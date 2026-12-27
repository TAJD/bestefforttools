# CLAUDE.md

Guidance for Claude Code in this repository.

## Development Commands

- `pnpm dev` - Vite dev server
- `pnpm lint` - ESLint (flat config, `eslint.config.mjs`)
- `pnpm format` / `pnpm format:check` - Prettier write / check
- `pnpm test` / `pnpm test:cov` - Vitest (optionally with coverage)
- `pnpm check` - lint + format:check + typecheck (incl. tests) + test with coverage thresholds + production build (`build:vite:prod`)
- `pnpm seo [slug]` / `pnpm seo:live [url]` - SEO audit of local MDX posts / live pages (via sitemap). Checks live in `lib/seoAnalyzer.ts`; page keyword configs in `lib/seoConfigs.ts`; JSON-LD generators in `lib/structuredData.ts`; tag generation in `lib/seo.ts`.

## Production: Cloudflare Workers, Vite static build

Cutover from Vercel/Next happened in IV-281. Production (`www.ironvolume.com`) is served by the
`ironvolume` Cloudflare Worker as **static assets** — the prerendered Vite SSG build in `dist/`,
config `wrangler.production.jsonc`. `viteapp/` (React +
`viteapp/routes.tsx`) is the source for the live site. The one piece of server code is
`worker/notFound.js`, which runs only when no asset matches and returns the 404 page with
`Cache-Control: no-store`: `_headers` rules match by path, so the `/assets/*` immutable rule would
otherwise let browsers cache a mid-deploy 404 for a year (IV-425). **The pre-cutover Next.js/OpenNext
implementation (`app/`, `next.config.ts`, `wrangler.jsonc`, `open-next.config.ts`, the `build:cf` /
`deploy` / `deploy:staging` scripts) has been removed from this repo** (2026-09-06, completing
IV-281's stated-but-unexecuted removal criterion) — it is gone, not "kept as rollback". If you need
it, it's in git history before this cleanup.

- `pnpm run build:vite:prod` - generates content (Hyrox seeds, blog, daily-wod archive), runs
  `scripts/prerender.mjs` to statically render every route to `dist/`, then OG images
  (`generate-og-images.tsx`), SEO files, feeds, and production cache headers
  (`cf-prepare-vite-production-headers.mjs`).
- **Auto-deploy**: Cloudflare Workers Builds is connected to `TAJD/bestefforttools` (configured on
  the `ironvolume` Worker under Settings > Builds — not in this repo, and no GitHub Actions deploy
  workflow is wanted). Every push to `main` runs `pnpm run build:vite:prod` then
  `npx wrangler deploy --config wrangler.production.jsonc`; other branches upload a preview version.
  Build vars (`NEXT_PUBLIC_FEEDBACK_*`) are set on the production trigger there. A merge to `main`
  is live in about a minute. Every PR and every `main` push carries a "Workers Builds: ironvolume"
  status check, so `gh pr checks <n>` shows the build result; then verify the live page.
- `pnpm run deploy:production` - the same build + deploy run by hand. Only for when Workers Builds
  is unavailable.
- **After each production deploy is live**, run `pnpm indexnow` (submits URLs derived from
  `lib/blog.ts` + the static list in `scripts/submit-indexnow.ts`). IndexNow verifies ownership by
  fetching `public/b7e4f2a1c8d39052e6f1a0b3d7c49812.txt` from the live site, so submitting before the
  deploy is live 403s. `INDEXNOW_KEY` env var optionally overrides the key in `lib/indexnow.ts` and
  MUST match that file.
- `pnpm run deploy:vite-preview` - deploys the same static build to a separate
  `ironvolume-vite-preview` Worker (`wrangler.vite.jsonc`, `noindex`) for pre-production checks —
  additive, doesn't touch production.
- Rollback: `git revert` on `main` — Workers Builds redeploys it. For an instant rollback without a
  commit, `wrangler rollback --config wrangler.production.jsonc` (or the dashboard). There is no
  framework fallback anymore — the Next/OpenNext path is deleted, and the Worker has only the
  `ASSETS` binding (no KV; the OpenNext incremental cache went with it).

## Architecture

Vite + React (no framework router magic — `viteapp/routes.tsx`, `viteapp/entry-client.tsx` /
`viteapp/entry-server.tsx`, prerendered by `scripts/prerender.mjs`) + TypeScript; Tailwind + shadcn/ui
(Radix); React Hook Form + Zod; Vitest + RTL + jsdom (`tests/viteapp/*`, plus shared-component tests
directly under `tests/`). Central app config in `config.ts`, nav in `config/navigation.ts`, domain
types in `types/*.ts`. `components/`, `lib/`, `config/`, `content/`, and `types/` are shared — they
are imported by `viteapp/` and are not framework-specific despite predating the Vite port.

Non-obvious wiring (everything else is discoverable from the tree):

- **Workout engines**: `lib/workoutGenerator.ts` (standard), `lib/hyroxWorkoutGenerator.ts` + `lib/geneticAlgorithm.ts` (HYROX optimization). All Hyrox modals (`HyroxTransitionModal`/`HyroxGenericModal`/`HyroxWodModal`) call the generators directly client-side — there are no `/api/*` route handlers anymore (those lived in the now-deleted `app/`).
- **Blog**: MDX in `content/blog/*.mdx` — frontmatter parsed by gray-matter in `lib/blog.ts`; bodies compiled via `@mdx-js/rollup` (see `vite.config.ts`) and rendered through `viteapp/mdxPosts.ts` / `viteapp/pages/BlogPost.tsx`. Global MDX components live in `mdx-components.tsx` at repo root (shared, framework-agnostic `useMDXComponents`). Optional frontmatter `faqs: [{question, answer}]` becomes FAQPage JSON-LD.
- **Feeds**: generated at build time into `dist/` by `scripts/generate-feeds.ts` (RSS + Atom).
- **Daily WOD archive**: `content/daily-wods/YYYY-MM-DD.json` are git-committed snapshots written by `.github/workflows/daily-wod.yml` (`pnpm snapshot:daily-wod`); `lib/dailyWodArchive.ts` reads them and falls back to computing today's WOD on the fly when the cron hasn't landed yet.
- **History**: `lib/workoutHistory.ts` (`loadHistory`, `saveHistoryEntry`, `getCurrentStreak`, `getExerciseFrequency`) feeds the home `ContinueLastSession` tile and the "Repeat n/4" badge in `WorkoutGenerator.tsx`. Only completed workouts count: tools other than the generator log through `logActivity` (once per `key`), usually via `components/MarkDone.tsx`; those entries have no movements and are read back with `entryActivity`.
- **Feedback**: a post-generation feedback widget (`components/FeedbackWidget.tsx`, `lib/feedbackClient.ts`) is mounted on `WorkoutDisplay`, `DeckOfCardsWorkoutGenerator`, `KettlebellComplexGenerator`, and the three Hyrox modals; it POSTs thumbs-up/down + optional comments directly to a projektor feedback source (`NEXT_PUBLIC_FEEDBACK_ENDPOINT`/`NEXT_PUBLIC_FEEDBACK_TOKEN`, both public by design) and no-ops when those env vars are absent. `/feedback` keeps its `mailto:feedback@ironvolume.com` link and also renders `viteapp/components/FeedbackForm.tsx` (type chips + message, honeypot, no rating, optional "Email me a reply" address sent as the projektor `submitterLabel`) instead of the widget.
- **What's new (`/updates`)**: hand-written release notes in `content/updates.ts`, newest first. Add an entry when a user-visible change merges — plain language, what changed for the athlete, not PR titles. The optional `fromFeedback: true` flag shows a "You asked, we shipped" badge; set it only for changes that actually came from user feedback.
- **Open source credits (`/open-source`)**: `content/openSource.generated.json` is committed and regenerated by `pnpm generate:open-source` (`pnpm licenses list --prod` + direct devDependencies, emails stripped). A test fails when a direct dependency is missing from it, so rerun the script after any dependency change.
- **Tool form controls**: build tool forms from `components/ui/` — `PageTitle` (eyebrow + title + one-line description), `ToolPanel` + `FIELD_LABEL`, `ChoiceChips` (any single choice up to ~8 short options — not `Switch`, not a dropdown, not ad-hoc `aria-pressed` buttons; multi-select toggles use `chipClass()`; checkbox cards use `OPTION_CARD`/`OPTION_CHECKBOX`), `NumberField` (every number input: text input with `inputMode`, clamps on blur; `emptyValue` for optional fields, `live` for live-updating tools, `pad` for zero-padded seconds), `QuickStartGuide` (`viteapp/components/`) for every tool's how-it-works panel, `useRevealResult` (`lib/`) to scroll/focus a new result, and `MoreOptions` for progressive disclosure: essentials stay visible, anything optional goes behind it, and pass `changed` labels + `onReset` so collapsed non-default settings are never invisible. Import these by file path, not the `@/components/ui` barrel — the barrel blew the pacing page's bundle budget.
- **UI/UX rules**: the workspace wiki page `ui-ux-design-playbook` (Projektor) is the source for page anatomy, which control to use, progressive disclosure, results, contrast/focus rules and the axe + guard-test verification. Follow it for any new or changed screen.
- **UI kit**: shadcn/ui in `components/ui/` with barrel export (`import { Button } from '@/components/ui'`); `cn()` from `@/lib/utils`; variants via class-variance-authority.

## Code Reuse (DRY)

- **Rule of three**: extract shared logic at 3+ call sites, not the first repeat. Don't abstract speculatively; when in doubt leave a `TODO(dry):` and file a projektor issue.
- Before writing, search for a nearby file solving the same problem (another modal, share-link encoder, generator page) and extend it instead of copying.
- Hyrox modal scaffolding lives in `components/hyrox/` (`HyroxModalShell`, `HyroxResult`/`HyroxModalActions`, `StationPicker`, `WodOutput`, `useHyroxSeedAutogenerate`) — build a new modal on those.

## Gotchas

- **ESLint 9 flat config**: lint is `eslint .`.
- **MDX = `@mdx-js/rollup`**, configured directly in `vite.config.ts` (remark-gfm/remark-frontmatter, rehype-slug/rehype-autolink-headings, plus the OG-image rehype plugin). Don't reintroduce `next-mdx-remote` or any Next-specific MDX pipeline.
- **Husky pre-commit**: runs lint-staged (eslint --fix + prettier on staged files) and `pnpm typecheck` (`tsc --noEmit`). `pnpm check` also runs `pnpm typecheck` (`tsconfig.test.json`, test files included) and enforces the 60% coverage thresholds in `vitest.config.ts`. The file needs `#!/usr/bin/env sh` as its first line or git fails with `Exec format error` on Windows.
- **pnpm.overrides don't reach peer-dep auto-installs** — if a vuln is only reached via `peer` edges (`pnpm why <pkg>`), add the package as a direct devDependency instead (how `esbuild` stays pinned).
- **CI installs with a frozen lockfile** — `pr-check.yml` runs plain `pnpm install`, but pnpm turns `--frozen-lockfile` on automatically when `CI` is set (daily-wod.yml passes the flag explicitly). Run `pnpm install --frozen-lockfile` locally before pushing any deps change; an overrides entry disagreeing with a direct dep's range counts as a mismatch.
- **Stale build caches break lint**: `eslint .` ignores `dist/`, `.next/`, `.wrangler/` and worktree dirs via `eslint.config.mjs`. If lint suddenly reports thousands of errors in generated files, a cache dir is missing from that ignore list — add it there rather than deleting the cache.
- **Windows worktree cleanup**: `git worktree remove` and `Remove-Item -Recurse` fail on long `node_modules` paths, and can also fail with `Directory not empty` right after removal (AV/indexer still has a file locked) — use `pnpm worktree:remove <path>` (`scripts/remove-worktree.ts`), which retries and falls back to a forced delete + `git worktree prune`.
- **Test timing lives in one place**: `tests/setup.ts` sets the Testing Library wait (`asyncUtilTimeout`, 5 s) and `vitest.config.ts` sets `testTimeout` (20 s). Don't add per-call `{ timeout }` or per-test timeouts. Lazy panels (`CustomizeDrawer`, `ActiveWorkoutRunner`) mount asynchronously, so drive the workout generator through `tests/workoutGeneratorHarness.ts` (`openCustomize`, `openAdvancedSettings`, `clickCopySetupLink`), which waits for the panel, and add new shared steps there. Mixing `userEvent.setup()` with a `navigator.clipboard` spy is order-dependent (user-event swaps the clipboard object); click with `fireEvent` when asserting on the spy.
- **Hyrox engine uses injectable RNG**: `fisherYatesShuffle`, `solveWithGeneticAlgorithm`, and both `generateHyrox*Workout` take `rng: () => number = Math.random`. Thread it through new helpers — bare `Math.random()` there breaks deterministic tests.
- **stop-writing-comments hook**: an `Edit` gets rejected ("Net comment count must decrease") if any comment line falls inside the edited hunk, even one whose text is unchanged — e.g. appending a new `it()` after the last test in a `describe` block re-includes the preceding `// comment` as context and trips it. Anchor `old_string`/`new_string` on the nearest non-comment line instead. A genuinely new WHY comment is rejected too — tell the user what you wanted to annotate so they can add it and mark it HUMAN-APPROVED to exempt it.

## Projektor Issue Tracker

Issue tracking uses **projektor** (MCP-native). Project **Iron Volume**, key **IV**, projectId `e04bf5ba-682b-4596-b6c9-ac8dfbb3144a`.

- Use `mcp__projektor__*` tools for ALL task tracking — not TodoWrite or markdown TODOs
- `get_issue` accepts refs like `IV-42`; `get_prioritized_issues` answers "what next?"; search before creating to avoid duplicates
- Epics are issues labeled `epic`; children link via `parentId`
- Persistent engineering knowledge lives in the IV project wiki (`engineering-notes` page). When a note there contradicts this file, this file wins — update the wiki.

## Session Completion

Before ending a work session: file projektor issues for follow-up work, run quality gates if code changed, update issue statuses, then `git pull --rebase && git push` and confirm `git status` shows up to date with origin. Work is not complete until the push succeeds — never leave work stranded locally or tell the user to push.

## Merge Authorization

- **Tech debt and straightforward bug fixes**: once quality gates are green (`pnpm check`), Claude may merge the PR into `main` autonomously — no need to wait for explicit per-PR sign-off.
- **Everything else** (features, refactors, anything with design/architecture judgment calls, or any PR/ticket that carries its own explicit "do not merge" instruction): still requires explicit user confirmation before merging, regardless of how complete or well-reviewed the diff looks.
- This applies to the top-level agent only — a dispatched subagent/fork must never merge on its own initiative, even one told to do read-only work, unless the parent conversation has already gotten explicit merge authorization and is delegating the merge itself.
