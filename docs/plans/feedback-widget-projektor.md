# Plan: Post-generation feedback widget (projektor feedback sources)

Status: planning only — nothing implemented.
Backend: projektor "feedback sources" (PROJ-378, merged). Write-only public endpoint
`POST /api/feedback/submit` with a per-source bearer token, CORS allow-list, dual
per-token/per-IP rate limiting, and admin-side triage in projektor.

## 1. What exists in this repo today

- **Generation surfaces** (where a workout appears after "Generate"):
  - `/workout-generator` → `components/WorkoutGenerator.tsx` renders results via
    `components/WorkoutDisplay.tsx` (line ~655). Rich result panel: seed permalink
    (`share.copyLink` / `ShareSpec.buildLink()` from `lib/useWorkoutShare.ts` +
    `lib/mainSharePayload.ts`), RPE logger, share menu.
  - `/hyrox-workout-generator` → `app/hyrox-workout-generator/page.tsx` mounts three
    modals, each with a `{workout && (...)}` result block:
    `components/HyroxWodModal.tsx` (~line 400), `components/HyroxTransitionModal.tsx`
    (~line 398), `components/HyroxGenericModal.tsx` (~line 344).
  - `/deckofcards` → `components/DeckOfCardsWorkoutGenerator.tsx`.
  - `components/HyroxWorkoutGenerator.tsx` exists but is **not mounted on any page**
    (only the three modals are) — do not wire it up as part of this work.
- **Existing feedback**: `/feedback` is a static `mailto:feedback@ironvolume.com` page
  (`app/feedback/page.tsx`). `.env.example` references a Notion-backed
  `app/api/feedback/route.ts` that no longer exists — stale comment, worth cleaning up
  while touching `.env.example`.
- **External-call precedent**: none of the internal `/api/*` routes proxy third-party
  services; they exist because the workout engines run server-side. Client-side
  third-party calls already exist (GoatCounter analytics, `components/GoatCounterTracker.tsx`;
  Vercel Analytics). There is **no proxy-external-APIs convention** to follow.
- **Env/config**: no `NEXT_PUBLIC_*` vars are used anywhere today. App config is
  `config.ts` (`appUrl: https://www.ironvolume.com`). Deploys: Vercel git integration,
  push-to-main auto-deploys production; env vars managed in Vercel (CLI authenticated
  as `tajd`).
- **Tests**: Vitest + RTL + jsdom, setup in `tests/setup.ts`, component tests mostly in
  `tests/*.test.tsx`, lib tests colocated `lib/*.test.ts`. Coverage thresholds 60%.
  Playwright e2e in `e2e/` (minimal). Quality gate: `pnpm check` (lint, format, test,
  build, cofferdam full-tree).
- **Issue tracking**: NOT beads. Migrated to projektor 2026-07-03 — project
  **Iron Volume**, key **IV**, projectId `e04bf5ba-682b-4596-b6c9-ac8dfbb3144a`.
  `.beads/issues.jsonl` is a read-only historical export; no bd mutations.

## 2. Architecture decision: direct client-side fetch (no proxy route)

**Recommendation: plain client-side `fetch()` from the widget to projektor. No Next.js
API proxy route.**

Reasoning:

- The feedback-source token is designed to be public — same trust model as a Stripe
  publishable key or Sentry DSN. It can only ever _write anonymous feedback rows_: no
  read access, no other capability, and the endpoint is rate-limited server-side
  (30/token + 100/IP per 60s) and revocable/rotatable by a projektor admin. There is
  nothing to hide, so `NEXT_PUBLIC_FEEDBACK_TOKEN` is safe.
- A proxy route would protect nothing: anyone who can extract the token could equally
  just POST to the proxy. It would add a serverless invocation per feedback, a second
  failure surface, and its own abuse/rate-limit story (worse: it would hide the
  submitter IP behind Vercel unless forwarded, weakening projektor's per-IP limit).
- Repo precedent supports client-side third-party calls (GoatCounter) and has no
  proxy-external-API pattern.
- CORS is explicitly supported by the endpoint (`OPTIONS` preflight + origin
  allow-list), i.e. it was built for exactly this browser-direct shape.

CORS caveat to respect: if ironvolume's origin is missing from the source's
`allowedOrigins`, the POST still stores the data but the browser fetch rejects (no
`Access-Control-Allow-Origin` on the response). So the allow-list MUST contain the real
production origin(s) — see §5.

## 3. Files to create

### `lib/feedbackClient.ts`

Small, dependency-free client:

```ts
export function isFeedbackEnabled(): boolean
// true iff NEXT_PUBLIC_FEEDBACK_TOKEN && NEXT_PUBLIC_FEEDBACK_ENDPOINT are set

export async function submitFeedback(input: {
  rating?: -1 | 1 // maps to ratingScale: 'thumbs'
  body?: string // 1–10000 chars
  sourceUrl?: string // max 2000 chars
}): Promise<boolean> // true on 201, false on ANY failure — never throws
```

- Endpoint/token from `process.env.NEXT_PUBLIC_FEEDBACK_ENDPOINT` /
  `NEXT_PUBLIC_FEEDBACK_TOKEN` (inlined at build time — that's fine, both are public).
- Payload: `ratingScale: 'thumbs'` sent iff `rating` present (API forbids scale
  without rating); include `appVersion` from
  `process.env.NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7)` when available, omit
  otherwise; **omit `submitterLabel` entirely** (no user auth exists — don't invent an
  identifier).
- `AbortSignal.timeout(5000)`, single attempt, no retry. Catch everything; in dev
  (`process.env.NODE_ENV !== 'production'`) `console.debug` the failure, in prod stay
  silent. Treat 400/401/403/429 the same as network failure from the widget's
  perspective: return `false`.

### `components/FeedbackWidget.tsx` (`'use client'`)

Props: `{ sourceUrl?: string; className?: string }`. Renders nothing when
`!isFeedbackEnabled()`.

State machine:

1. **idle** — compact row: "Rate this workout" + thumbs-up / thumbs-down buttons
   (lucide `ThumbsUp`/`ThumbsDown`, styled with the repo's neo-brutal tokens:
   `border-2 border-ink`, `font-mono text-[10px] uppercase tracking-widest`,
   `dark:border-bone`, lime accent — match the "Seed" chip in `WorkoutDisplay.tsx`).
   Buttons ≥44px tap targets (matches existing a11y conventions), `aria-label`s.
2. On tap → **fire the rating POST immediately** (fire-and-forget; don't await before
   updating UI) → **rated**: selected thumb stays highlighted, show "Thanks!" plus an
   optional inline expand: "Add a comment" → textarea (maxLength 2000 in the UI,
   well under the 10000 API cap) + Send button.
3. Send comment → second POST with `body` only (no rating — avoids double-counting
   the rating; the shared `sourceUrl` ties the two rows together in triage) →
   **done**: "Sent — thanks!".
4. Any failure → no error UI, no retry. The thumb stays visually selected ("thanks"
   optimism); the comment path may quietly disable the Send button after one attempt.
   The widget must never block or degrade generation — it only ever renders _after_
   a workout exists and all its I/O is fire-and-forget.

Reset-per-workout: callers remount via `key` (e.g. `key={seed}` or a generation
counter) so a fresh workout gets a fresh idle widget. No localStorage.

Tradeoff noted for review (open question §7): the instant-rating design produces two
feedback rows when a comment is added. Alternative — hold the rating locally and send
one combined POST on "Send"/collapse — risks losing the rating entirely when the user
navigates away, which defeats the fast-path purpose. Recommendation stands with
instant rating.

## 4. Files to edit (mount points)

Phase 1 (this issue):

- `components/WorkoutDisplay.tsx` — add `<FeedbackWidget sourceUrl={shareLink} key={seed} />`
  below the share/start row (~line 185). `sourceUrl` = the seed permalink
  (`share`'s `ShareSpec.buildLink()` result — thread it in as a prop or compute from
  the existing `spec`; falls back to `window.location.href` inside the widget when
  absent).
- `components/HyroxWodModal.tsx`, `components/HyroxTransitionModal.tsx`,
  `components/HyroxGenericModal.tsx` — add the widget at the bottom of each
  `{workout && (...)}` result block. `sourceUrl` = the modal's setup share link
  (`lib/hyroxWodSetupLink.ts` etc. already encode reproducible links) or
  `window.location.href` if simpler — the hyrox page URL identifies the tool either way.

Phase 2 (separate follow-up issue, optional): `components/DeckOfCardsWorkoutGenerator.tsx`.

Supporting edits:

- `.env.example` — replace the stale Notion block with:
  ```
  # projektor feedback source (public — safe to expose client-side)
  NEXT_PUBLIC_FEEDBACK_ENDPOINT=https://<projektor-host>/api/feedback/submit
  NEXT_PUBLIC_FEEDBACK_TOKEN=fs_xxx
  ```
- `CLAUDE.md` — update the Architecture "Feedback" bullet (currently "mailto link — no
  backend") to mention the widget + projektor source.
- Do NOT touch `app/feedback/page.tsx` in this pass (the mailto page can stay; a
  later enhancement could add the same widget there with a body-only flow).

## 5. Manual one-time setup (projektor admin — NOT in this codebase)

1. In projektor, run `create_feedback_source` (MCP tool, or the project-settings UI
   equivalent) against the **Iron Volume (IV)** project:
   - name: `ironvolume-web`
   - `allowedOrigins`: `https://www.ironvolume.com`, `https://ironvolume.com`
     (config.ts uses www; include the apex defensively), plus `http://localhost:3000`
     if we want local-dev testing against the real source (decide in §7).
2. Copy the returned token.
3. `vercel env add NEXT_PUBLIC_FEEDBACK_TOKEN` (+ `NEXT_PUBLIC_FEEDBACK_ENDPOINT`)
   for Production (Preview deliberately excluded unless preview origins are added to
   the allow-list), and mirror into local `.env.local`.
4. If `appVersion` = commit SHA is wanted: enable "Automatically expose System
   Environment Variables" in the Vercel project so
   `NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA` exists at build time. Otherwise the field is
   simply omitted — the client code handles both.

Token safety, stated explicitly: baking the token into a `NEXT_PUBLIC_*` var is safe
because it grants exactly one capability — writing anonymous feedback rows to one
source — with no read-back (the endpoint is write-only from outside), server-side
rate limiting, and admin-side pause (`403` when `isActive: false`) and revocation.
This is the Stripe-publishable-key / Sentry-DSN trust model, and it is the documented
intent of PROJ-378.

## 6. Testing

- `lib/feedbackClient.test.ts` (colocated, matches lib convention):
  - builds the correct payload: `Authorization: Bearer …`, `Content-Type:
application/json`, `{ rating: 1, ratingScale: 'thumbs', sourceUrl, appVersion? }`;
    body-only submission omits `rating`/`ratingScale`.
  - returns `false` and does not throw on: fetch rejection, 429, 401, 400.
  - no-ops (returns `false`, no fetch call) when env vars are absent.
  - Mock `global.fetch` with `vi.stubGlobal` / `vi.stubEnv` for env.
- `tests/FeedbackWidget.test.tsx` (matches component-test convention):
  - renders both thumbs when enabled; renders nothing when token env absent.
  - click thumbs-up → fetch called once with `rating: 1`; thumbs-down → `-1`.
  - after rating: "Add a comment" expands; sending posts `body` and shows sent state.
  - fetch rejects → component still shows the thanks/selected state, no error thrown
    (assert via absence of unhandled rejection + stable DOM).
  - `key` remount resets to idle.
- e2e: none (would require a live token); existing Playwright suite untouched.
- Gate: `pnpm check` — note cofferdam runs full-tree; new files may surface findings
  (duplicate-block etc.). Fix properly rather than baselining if feasible.

## 7. Open questions (need a human call before implementation)

1. **Projektor endpoint URL + which project hosts the source** — assume the dogfood
   projektor instance, IV project. Confirm the exact host for
   `NEXT_PUBLIC_FEEDBACK_ENDPOINT`.
2. **Comment UX**: accept the two-row tradeoff (instant rating POST + separate
   body-only POST), or single combined POST on explicit send (risks losing ratings)?
   Plan recommends the former.
3. **allowedOrigins scope**: production only, or also `http://localhost:3000` (dev
   smoke-testing) and/or Vercel preview domains (would require enabling the token in
   Preview env too)?
4. **v1 surfaces**: WorkoutDisplay + the three Hyrox modals (recommended), or
   WorkoutDisplay only first?
5. **appVersion**: enable Vercel system-env exposure for the commit SHA, or omit the
   field entirely in v1?

## 8. Tracking

File a projektor issue in **Iron Volume (IV)** (not beads — migrated). Draft:

> **Title**: Post-generation feedback widget wired to projektor feedback source
>
> **Body**: Add a thumbs-up/down + optional-comment widget shown after every generated
> workout (WorkoutDisplay + the three Hyrox modals), POSTing to projektor's public
> feedback endpoint (`POST /api/feedback/submit`, PROJ-378) with
> `ratingScale: "thumbs"`. Direct client-side fetch; token/endpoint in
> `NEXT_PUBLIC_FEEDBACK_TOKEN` / `NEXT_PUBLIC_FEEDBACK_ENDPOINT` (token is public by
> design — write-only, rate-limited, revocable). Fails silently: never blocks or
> degrades generation. New: `lib/feedbackClient.ts`, `components/FeedbackWidget.tsx`
>
> - tests. Manual prerequisite: admin creates the `ironvolume-web` feedback source on
>   the IV project with `allowedOrigins` = ironvolume production origin(s) and loads the
>   token into Vercel prod env. Plan: `docs/plans/feedback-widget-projektor.md`.
>   Follow-up (separate issue): deckofcards surface; `/feedback` page body-only variant.
