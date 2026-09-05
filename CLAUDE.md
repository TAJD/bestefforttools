# CLAUDE.md

Guidance for Claude Code in this repository.

## Development Commands

- `pnpm dev` - Dev server (Turbopack)
- `pnpm build` / `pnpm start` - Production build / serve
- `pnpm lint` - ESLint (flat config, `eslint.config.mjs`)
- `pnpm format` / `pnpm format:check` - Prettier write / check
- `pnpm test` / `pnpm test:cov` - Vitest (optionally with coverage)
- `pnpm check` - lint + format:check + test + build
- `pnpm seo [slug]` / `pnpm seo:live [url]` - SEO audit of local MDX posts / live pages (via sitemap). Checks live in `lib/seoAnalyzer.ts`; page keyword configs in `lib/seoConfigs.ts`; JSON-LD generators in `lib/structuredData.ts`; tag generation in `lib/seo.ts`.

## Vercel & IndexNow

- Vercel CLI is installed and authenticated as `tajd`. Use for diagnostics (`vercel ls`, `vercel inspect <url> [--logs]`) — **not** `vercel deploy` without confirmation.
- **Auto-deploy**: pushing to `main` deploys to production via the Git integration; a manual `vercel --prod` after pushing is redundant.
- **After each production deploy is live**, run `pnpm indexnow` (submits URLs derived from `lib/blog.ts` + the static list in `scripts/submit-indexnow.ts`). IndexNow verifies ownership by fetching `public/b7e4f2a1c8d39052e6f1a0b3d7c49812.txt` from the live site, so submitting before the deploy is live 403s. `INDEXNOW_KEY` env var optionally overrides the key in `lib/indexnow.ts` and MUST match that file.
- Vercel remains production until the Cloudflare Workers cutover (IV-240, epic IV-234) — this section will be replaced (not merely supplemented) once `www.ironvolume.com` cuts over.

## Cloudflare Workers (migration in progress — staging only)

Migration tracked under epic IV-234; see wiki `cloudflare-migration-plan`. Uses `@opennextjs/cloudflare` — same Next.js codebase, no framework port.

- `pnpm run build:cf` - builds the Next app then bundles it for Workers via `opennextjs-cloudflare build` (config in `open-next.config.ts`, which also runs `scripts/cf-prepare-og-static.mjs` and `scripts/cf-prepare-cache-headers.mjs` between the two steps — see IV-262).
- `pnpm run preview` - runs the built Worker locally via `opennextjs-cloudflare preview` (wraps `wrangler dev`).
- `pnpm run deploy:staging` - builds and deploys to the `ironvolume-staging` Worker (`wrangler.jsonc` → `env.staging`). This is the only deploy target until cutover — never run `pnpm run deploy` (deploys the production-named `ironvolume` Worker) without explicit sign-off.
- `pnpm run cf-typegen` - regenerates `wrangler`'s `Env` types from `wrangler.jsonc`.
- Three `pnpm patch`es under `patches/` (`@opennextjs/aws`, `@opennextjs/cloudflare`, `next`) are required for this stack to run on Workers at all — see IV-261 for what each does and why; re-verify them on every `@opennextjs/*`/`next` version bump.
- CI (`pr-check.yml`) runs `pnpm run build:cf` after `pnpm run check` on every PR so a Worker-bundling regression fails CI even before staging deploy.
- Rollback for a bad staging deploy: `wrangler rollback --env staging`.
- `pnpm run deploy:vite-preview` - deploys the Vite SSG static build (`dist/`, IV-271) to a separate `ironvolume-vite-preview` Worker via its own config (`wrangler.vite.jsonc`) — additive, doesn't touch `wrangler.jsonc` or the `staging` env above. Only a handful of pages exist in `viteapp/` so far (IV-272–278), so this preview is not yet a full site — full OpenNext/KV/prune-script removal from `staging` (IV-279) is deferred until page-porting is far enough along that switching doesn't regress it.

## Architecture

Next.js 16 (App Router, Turbopack) + React 19 + TypeScript; Tailwind + shadcn/ui (Radix); next-themes; React Hook Form + Zod; Vitest + RTL + jsdom. Central app config in `config.ts`, nav in `config/navigation.ts`, domain types in `types/*.ts`.

Non-obvious wiring (everything else is discoverable from the tree):

- **Workout engines**: `lib/workoutGenerator.ts` (standard), `lib/hyroxWorkoutGenerator.ts` + `lib/geneticAlgorithm.ts` (HYROX optimization). `/api/workouts` remains (still exercised by `scripts/cf-smoke-test.mjs` against staging) with `.test.ts` coverage; `/api/hyroxworkouts` and `/api/hyroxgeneric` were retired in IV-291 once `HyroxTransitionModal`/`HyroxGenericModal` call the generators directly. `/api/hyroxwod` still exists (out of IV-291's stated scope) even though `HyroxWodModal` also now calls `generateHyroxWod` directly.
- **Blog**: MDX in `content/blog/*.mdx` — frontmatter parsed by gray-matter in `lib/blog.ts`; bodies compiled at build time by `@next/mdx` and rendered at `app/blog/[slug]/page.tsx` via `await import(\`@/content/blog/${slug}.mdx\`)`. Global MDX components live in `mdx-components.tsx`at repo root. Optional frontmatter`faqs: [{question, answer}]` becomes FAQPage JSON-LD.
- **Feeds**: `app/feed.xml` (RSS) + `app/atom.xml` (Atom); autodiscovery `<link>` tags emitted via `metadata.alternates.types` in `lib/seo.ts` on every page.
- **Daily WOD archive**: `content/daily-wods/YYYY-MM-DD.json` are git-committed snapshots written by `.github/workflows/daily-wod.yml` (`pnpm snapshot:daily-wod`); `lib/dailyWodArchive.ts` reads them and falls back to computing today's WOD on the fly when the cron hasn't landed yet.
- **History**: `lib/workoutHistory.ts` (`loadHistory`, `saveHistoryEntry`, `getCurrentStreak`, `getExerciseFrequency`) feeds the home `ContinueLastSession` tile and the "Repeat n/4" badge in `WorkoutGenerator.tsx`.
- **Feedback**: a post-generation feedback widget (`components/FeedbackWidget.tsx`, `lib/feedbackClient.ts`) is mounted on `WorkoutDisplay`, `DeckOfCardsWorkoutGenerator`, and the three Hyrox modals; it POSTs thumbs-up/down + optional comments directly to a projektor feedback source (`NEXT_PUBLIC_FEEDBACK_ENDPOINT`/`NEXT_PUBLIC_FEEDBACK_TOKEN`, both public by design) and no-ops when those env vars are absent. `/feedback` keeps its `mailto:feedback@ironvolume.com` link and also renders the widget in `mode="comment-only"` (no rating, body-only) as a lower-friction alternative.
- **UI kit**: shadcn/ui in `components/ui/` with barrel export (`import { Button } from '@/components/ui'`); `cn()` from `@/lib/utils`; variants via class-variance-authority.

## Code Reuse (DRY)

- **Rule of three**: extract shared logic at 3+ call sites, not the first repeat. Don't abstract speculatively; when in doubt leave a `TODO(dry):` and file a projektor issue.
- Before writing, search for a nearby file solving the same problem (another modal, route handler, permalink encoder) and extend it instead of copying.
- Modal scaffolding (Dialog shell, exercise-checkbox grid, loading skeleton) lives in dedicated wrappers — don't recreate inline.
- API route error handling has a fixed shape: `WorkoutValidationError` → 400 `VALIDATION_ERROR`, `SyntaxError` → 400 `PARSE_ERROR`, fallback `console.error` + 500 `INTERNAL_ERROR` — use the shared helper.

## Gotchas

- **ESLint 9 flat config**: lint is `eslint .` (`next lint` was removed in Next 16).
- **Turbopack dev** is default; webpack-only plugins won't apply.
- **MDX = `@next/mdx`, not `next-mdx-remote`.** `next-mdx-remote/rsc` v6 deadlocks (`ReadableStream is already closed`) under Next 16 + React 19 dev. Don't reintroduce it. remark/rehype plugins must be STRING refs in `next.config.ts` (`['remark-gfm']`) — Turbopack requires JSON-serializable loader options.
- **Husky pre-commit shebang**: `.husky/pre-commit` needs `#!/usr/bin/env sh` first line or git fails with `Exec format error` on Windows.
- **pnpm.overrides don't reach peer-dep auto-installs** — if a vuln is only reached via `peer` edges (`pnpm why <pkg>`), add the package as a direct devDependency instead (how `esbuild` stays pinned).
- **Vercel runs `pnpm install --frozen-lockfile`** — verify locally before pushing any deps change; an overrides entry disagreeing with a direct dep's range counts as a mismatch.
- **Windows worktree cleanup**: `git worktree remove` and `Remove-Item -Recurse` fail on long `node_modules` paths, and can also fail with `Directory not empty` right after removal (AV/indexer still has a file locked) — use `pnpm worktree:remove <path>` (`scripts/remove-worktree.ts`), which retries and falls back to a forced delete + `git worktree prune`.
- **Hyrox engine uses injectable RNG**: `fisherYatesShuffle`, `solveWithGeneticAlgorithm`, and both `generateHyrox*Workout` take `rng: () => number = Math.random`. Thread it through new helpers — bare `Math.random()` there breaks deterministic tests.
- **stop-writing-comments hook**: an `Edit` gets rejected ("Net comment count must decrease") if any comment line falls inside the edited hunk, even one whose text is unchanged — e.g. appending a new `it()` after the last test in a `describe` block re-includes the preceding `// comment` as context and trips it. Anchor `old_string`/`new_string` on the nearest non-comment line instead. A genuinely new WHY comment is rejected too — tell the user what you wanted to annotate so they can add it and mark it HUMAN-APPROVED to exempt it.

## Projektor Issue Tracker

Issue tracking uses **projektor** (MCP-native). Project **Iron Volume**, key **IV**, projectId `e04bf5ba-682b-4596-b6c9-ac8dfbb3144a`.

- Use `mcp__projektor__*` tools for ALL task tracking — not bd/beads, TodoWrite, or markdown TODOs
- `get_issue` accepts refs like `IV-42`; `get_prioritized_issues` answers "what next?"; search before creating to avoid duplicates
- Epics are issues labeled `epic`; children link via `parentId`
- Persistent engineering knowledge lives in the IV project wiki (`engineering-notes` page)
- Migrated from beads 2026-07-03 (IV-6); `.beads/issues.jsonl` is a read-only historical export — no bd mutations in this repo

## Session Completion

Before ending a work session: file projektor issues for follow-up work, run quality gates if code changed, update issue statuses, then `git pull --rebase && git push` and confirm `git status` shows up to date with origin. Work is not complete until the push succeeds — never leave work stranded locally or tell the user to push.

## Merge Authorization

- **Tech debt and straightforward bug fixes**: once quality gates are green (`pnpm check`), Claude may merge the PR into `main` autonomously — no need to wait for explicit per-PR sign-off.
- **Everything else** (features, refactors, anything with design/architecture judgment calls, or any PR/ticket that carries its own explicit "do not merge" instruction): still requires explicit user confirmation before merging, regardless of how complete or well-reviewed the diff looks.
- This applies to the top-level agent only — a dispatched subagent/fork must never merge on its own initiative, even one told to do read-only work, unless the parent conversation has already gotten explicit merge authorization and is delegating the merge itself.
