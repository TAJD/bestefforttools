# Report: post-generation feedback widget (PROJ-378 client, IV project)

Branch: `feat/feedback-widget`. Commit: `ead3a88`.

## What I built

- `lib/feedbackClient.ts` — `isFeedbackEnabled()` and `submitFeedback()`. Reads
  `NEXT_PUBLIC_FEEDBACK_ENDPOINT` / `NEXT_PUBLIC_FEEDBACK_TOKEN` from `process.env`,
  no-ops (`false`, no fetch) when either is absent. Payload: `rating` +
  `ratingScale: 'thumbs'` iff a rating is given, `body` iff given, `sourceUrl`,
  optional `appVersion` from `NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA?.slice(0, 7)`.
  `AbortSignal.timeout(5000)`, single attempt, never throws — any rejection or
  non-2xx (400/401/403/429 included) resolves `false`; dev-only `console.debug`
  on failure.
- `components/FeedbackWidget.tsx` (`'use client'`) — idle → rated → commenting →
  done state machine. Idle renders thumbs-up/down (44px targets, `aria-label`s,
  neo-brutal border/font-mono styling matching the "Seed" chip convention in
  `WorkoutDisplay.tsx`). Tapping a thumb fires the rating POST immediately
  (fire-and-forget) and shows "Thanks!" + "Add a comment". Sending a comment
  fires a second, body-only POST (two triage rows, per the plan's chosen
  comment-UX option). Any failure leaves the UI in its optimistic state — no
  error UI, no retry. Renders `null` when `isFeedbackEnabled()` is false.
  Broken into small sub-components (`IdleRow`, `RatedThumb`, `CommentBox`) to
  keep cyclomatic complexity under cofferdam's threshold.
- Mount points (all four recommended v1 surfaces):
  - `components/WorkoutDisplay.tsx` — new optional `shareUrl` prop, renders
    `<FeedbackWidget key={seed} sourceUrl={shareUrl} />` below the share/start row.
  - `components/WorkoutGenerator.tsx` — computes `feedbackSourceUrl` via the
    existing `buildShareSpec()?.buildLink()` (the same builder the share menu
    uses) and threads it into `WorkoutDisplay` as `shareUrl`.
  - `components/HyroxWodModal.tsx`, `HyroxTransitionModal.tsx`,
    `HyroxGenericModal.tsx` — each renders `<FeedbackWidget key={seed} />` at the
    bottom of the result block, with no `sourceUrl` passed (the widget falls back
    to `window.location.href`, per the plan's explicitly-sanctioned simpler
    option — the hyrox page URL identifies the tool either way).
- `.env.example` — created with the feedback source block from the plan.
  **Not committed**: `.env*` is gitignored repo-wide (no `!.env.example`
  negation), so this file exists only in the working tree. See "Judgment
  calls" below.
- `CLAUDE.md` — extended the "Feedback" architecture bullet to mention the new
  widget, its files, and its env vars.
- Tests (TDD — written first, confirmed failing on missing modules, then made
  to pass):
  - `lib/feedbackClient.test.ts` — payload shape (rating vs body-only), env-var
    no-op, appVersion presence/absence, false-on-failure for rejection and
    400/401/429.
  - `tests/FeedbackWidget.test.tsx` — renders nothing when disabled; renders
    both thumbs when enabled; thumbs-up/down POST the right rating; comment
    expand → body-only POST → "sent" state; fetch rejection still shows the
    rated/thanks state; a fresh mount after a prior instance was rated starts
    idle again (remount-via-`key` semantics).

## Verification

- `pnpm vitest run lib/feedbackClient.test.ts tests/FeedbackWidget.test.tsx` — new tests fail before implementation (confirmed: `Failed to resolve import`), then **pass** (19/19) after implementation.
- `pnpm vitest run` (full suite) — **pass**, 470/470 tests, 43/43 files.
- `pnpm check` (`cofferdam:plugins` → `lint` → `format:check` → `test` → `build` → `cofferdam:full`) — **pass**, exit 0.
  - First pass surfaced 4 new cofferdam findings (2 `Readability.MaxLineLength`
    in `FeedbackWidget.tsx`, 1 `Refactor.CyclomaticComplexity` in the widget's
    main function, 1 `Refactor.DuplicateBlock` — the Hyrox modals' import
    blocks became byte-identical for 6 lines once `FeedbackWidget` was added to
    both alphabetically). Fixed properly rather than baselining: split long
    class strings into joined arrays, extracted `IdleRow`/`RatedThumb`/
    `CommentBox` sub-components to cut cyclomatic complexity, and added an
    inline `// cofferdam-ignore: Refactor.DuplicateBlock` on the Hyrox modal
    import block (matching the repo's existing suppression convention for
    structurally-required, non-logic duplication — see
    `app/blog/category/[category]/page.tsx:1`). Re-ran: **0 new findings**
    (341 baselined, unchanged from before this work).
  - `pnpm build` — compiled successfully, static generation completed
    (149/149 pages).

## Judgment calls / deviations

1. **`.env.example` cannot be committed.** The repo's `.gitignore` has a bare
   `.env*` entry with no `.env.example` negation, so the file the plan asks me
   to edit is not tracked by git at all (confirmed via `git ls-files` — no env
   files were ever committed here, despite the plan's §1 describing an
   existing "stale Notion block" in one). I created `.env.example` with the
   exact content from plan §4, but it will not show up in `git status` /
   `git add` without `-f`, and I didn't want to unilaterally change
   `.gitignore` or force-add a normally-ignored file pattern — that's a repo
   convention decision outside this task's scope. **Flag for you**: either
   `git add -f .env.example` once, or add a `!.env.example` negation to
   `.gitignore`, so the placeholder ships. The file exists in the worktree at
   `C:\Users\tajdi\bestefforttools.wt\feedback-widget\.env.example` right now if
   you want to inspect/commit it directly.
2. **Threading `sourceUrl` into `WorkoutDisplay`**: the plan allowed either
   threading it as a prop or falling back to `window.location.href`. I threaded
   it via `buildShareSpec()?.buildLink()` in `WorkoutGenerator.tsx` (reusing the
   exact builder the share menu already uses) rather than duplicating link
   logic — this was the "compute from the existing spec" option the plan named
   explicitly, so no new judgment call beyond picking that named option.
3. Per your instructions, did not implement: `allowedOrigins` scope (manual
   projektor-admin step — decision recorded as production origins +
   `http://localhost:3000` for dev, no preview domains); Vercel system-env
   exposure for `NEXT_PUBLIC_VERCEL_GIT_COMMIT_SHA` (separate dashboard step —
   code handles both present/absent); `DeckOfCardsWorkoutGenerator.tsx` and
   `app/feedback/page.tsx` untouched, as directed.
4. Initial blocker (already resolved before I started building): the plan file
   was missing from this worktree on first read (untracked in the main
   checkout, so `git worktree add` never carried it over). A teammate session
   copied it into place before I proceeded; noting it here only for the record,
   since it explains why `docs/plans/feedback-widget-projektor.md` is staged as
   an **added** file in this commit rather than pre-existing.

## Files touched

- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\lib\feedbackClient.ts` (new)
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\lib\feedbackClient.test.ts` (new)
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\components\FeedbackWidget.tsx` (new)
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\tests\FeedbackWidget.test.tsx` (new)
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\components\WorkoutDisplay.tsx`
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\components\WorkoutGenerator.tsx`
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\components\HyroxWodModal.tsx`
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\components\HyroxTransitionModal.tsx`
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\components\HyroxGenericModal.tsx`
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\CLAUDE.md`
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\.env.example` (new, **untracked** — see judgment call #1)
- `C:\Users\tajdi\bestefforttools.wt\feedback-widget\docs\plans\feedback-widget-projektor.md` (committed alongside implementation)
