# CLAUDE.md

Guidance for Claude Code in this repository.

## Development Commands

- `pnpm dev` - Dev server (Turbopack)
- `pnpm build` / `pnpm start` - Production build / serve
- `pnpm lint` - ESLint (flat config, `eslint.config.mjs`)
- `pnpm format` / `pnpm format:check` - Prettier write / check
- `pnpm test` / `pnpm test:cov` - Vitest (optionally with coverage)
- `pnpm check` - lint + format:check + test + build + cofferdam
- `pnpm seo [slug]` / `pnpm seo:live [url]` - SEO audit of local MDX posts / live pages (via sitemap). Checks live in `lib/seoAnalyzer.ts`; page keyword configs in `lib/seoConfigs.ts`; JSON-LD generators in `lib/structuredData.ts`; tag generation in `lib/seo.ts`.

## Vercel & IndexNow

- Vercel CLI is installed and authenticated as `tajd`. Use for diagnostics (`vercel ls`, `vercel inspect <url> [--logs]`) — **not** `vercel deploy` without confirmation.
- **Auto-deploy**: pushing to `main` deploys to production via the Git integration; a manual `vercel --prod` after pushing is redundant.
- **After each production deploy is live**, run `pnpm indexnow` (submits URLs derived from `lib/blog.ts` + the static list in `scripts/submit-indexnow.ts`). IndexNow verifies ownership by fetching `public/b7e4f2a1c8d39052e6f1a0b3d7c49812.txt` from the live site, so submitting before the deploy is live 403s. `INDEXNOW_KEY` env var optionally overrides the key in `lib/indexnow.ts` and MUST match that file.

## Architecture

Next.js 16 (App Router, Turbopack) + React 19 + TypeScript; Tailwind + shadcn/ui (Radix); next-themes; React Hook Form + Zod; Vitest + RTL + jsdom. Central app config in `config.ts`, nav in `config/navigation.ts`, domain types in `types/*.ts`.

Non-obvious wiring (everything else is discoverable from the tree):

- **Workout engines**: `lib/workoutGenerator.ts` (standard), `lib/hyroxWorkoutGenerator.ts` + `lib/geneticAlgorithm.ts` (HYROX optimization). API routes `/api/workouts`, `/api/hyroxworkouts`, `/api/hyroxgeneric` each have `.test.ts` coverage.
- **Blog**: MDX in `content/blog/*.mdx` — frontmatter parsed by gray-matter in `lib/blog.ts`; bodies compiled at build time by `@next/mdx` and rendered at `app/blog/[slug]/page.tsx` via `await import(\`@/content/blog/${slug}.mdx\`)`. Global MDX components live in `mdx-components.tsx`at repo root. Optional frontmatter`faqs: [{question, answer}]` becomes FAQPage JSON-LD.
- **Feeds**: `app/feed.xml` (RSS) + `app/atom.xml` (Atom); autodiscovery `<link>` tags emitted via `metadata.alternates.types` in `lib/seo.ts` on every page.
- **History**: `lib/workoutHistory.ts` (`loadHistory`, `saveHistoryEntry`, `getCurrentStreak`, `getExerciseFrequency`) feeds the home `ContinueLastSession` tile and the "Repeat n/4" badge in `WorkoutGenerator.tsx`.
- **Feedback**: a post-generation feedback widget (`components/FeedbackWidget.tsx`, `lib/feedbackClient.ts`) is mounted on `WorkoutDisplay`, `DeckOfCardsWorkoutGenerator`, and the three Hyrox modals; it POSTs thumbs-up/down + optional comments directly to a projektor feedback source (`NEXT_PUBLIC_FEEDBACK_ENDPOINT`/`NEXT_PUBLIC_FEEDBACK_TOKEN`, both public by design) and no-ops when those env vars are absent. `/feedback` keeps its `mailto:feedback@ironvolume.com` link and also renders the widget in `mode="comment-only"` (no rating, body-only) as a lower-friction alternative.
- **UI kit**: shadcn/ui in `components/ui/` with barrel export (`import { Button } from '@/components/ui'`); `cn()` from `@/lib/utils`; variants via class-variance-authority.

## Code Reuse (DRY)

- **Rule of three**: extract shared logic at 3+ call sites, not the first repeat. Don't abstract speculatively; when in doubt leave a `TODO(dry):` and file a projektor issue.
- Before writing, search for a nearby file solving the same problem (another modal, route handler, permalink encoder) and extend it instead of copying.
- Modal scaffolding (Dialog shell, exercise-checkbox grid, loading skeleton) lives in dedicated wrappers — don't recreate inline.
- API route error handling has a fixed shape: `WorkoutValidationError` → 400 `VALIDATION_ERROR`, `SyntaxError` → 400 `PARSE_ERROR`, fallback `console.error` + 500 `INTERNAL_ERROR` — use the shared helper.
- Much of this is enforced by cofferdam (`Refactor.DuplicateBlock`, layer/import rules from `cofferdam.invariants.toml`, custom plugins in `tools/cofferdam-checks/` — see `hyrox-rng` for plugin conventions).

## Gotchas

- **ESLint 9 flat config**: lint is `eslint .` (`next lint` was removed in Next 16).
- **Turbopack dev** is default; webpack-only plugins won't apply.
- **MDX = `@next/mdx`, not `next-mdx-remote`.** `next-mdx-remote/rsc` v6 deadlocks (`ReadableStream is already closed`) under Next 16 + React 19 dev. Don't reintroduce it (a cofferdam invariant guards this). remark/rehype plugins must be STRING refs in `next.config.ts` (`['remark-gfm']`) — Turbopack requires JSON-serializable loader options.
- **Husky pre-commit shebang**: `.husky/pre-commit` needs `#!/usr/bin/env sh` first line or git fails with `Exec format error` on Windows.
- **pnpm.overrides don't reach peer-dep auto-installs** — if a vuln is only reached via `peer` edges (`pnpm why <pkg>`), add the package as a direct devDependency instead (how `esbuild` stays pinned).
- **Vercel runs `pnpm install --frozen-lockfile`** — verify locally before pushing any deps change; an overrides entry disagreeing with a direct dep's range counts as a mismatch.
- **Windows worktree cleanup**: `git worktree remove` and `Remove-Item -Recurse` fail on long `node_modules` paths — use `cmd //c "rd /s /q <path>"` after `git worktree prune`.
- **Hyrox engine uses injectable RNG**: `fisherYatesShuffle`, `solveWithGeneticAlgorithm`, and both `generateHyrox*Workout` take `rng: () => number = Math.random`. Thread it through new helpers — bare `Math.random()` there breaks deterministic tests (cofferdam `Refactor.HyroxRng` flags it).
- **Cofferdam**: one gate everywhere — CI (`.github/workflows/pr-check.yml`) and pre-push both run `pnpm check`-equivalent (test + `cofferdam:plugins` + `cofferdam:full`), so green-local = green-CI. Always full-tree (PR-mode `--since` causes partial-graph false positives) and `--no-cache` (disk cache has a poisoning bug that reports baselined findings as new). Plugins must be built via `cofferdam:plugins` or they emit `Warning.PluginLoadFailed`. To accept new findings: `pnpm cofferdam:fix` (baseline write + cache clear) and commit `.cofferdam/baseline.json`. Editing a file with baselined findings can resurface them via hash drift — same fix.

## Projektor Issue Tracker

Issue tracking uses **projektor** (MCP-native). Project **Iron Volume**, key **IV**, projectId `e04bf5ba-682b-4596-b6c9-ac8dfbb3144a`.

- Use `mcp__projektor__*` tools for ALL task tracking — not bd/beads, TodoWrite, or markdown TODOs
- `get_issue` accepts refs like `IV-42`; `get_prioritized_issues` answers "what next?"; search before creating to avoid duplicates
- Epics are issues labeled `epic`; children link via `parentId`
- Persistent engineering knowledge lives in the IV project wiki (`engineering-notes` page)
- Migrated from beads 2026-07-03 (IV-6); `.beads/issues.jsonl` is a read-only historical export — no bd mutations in this repo

## Session Completion

Before ending a work session: file projektor issues for follow-up work, run quality gates if code changed, update issue statuses, then `git pull --rebase && git push` and confirm `git status` shows up to date with origin. Work is not complete until the push succeeds — never leave work stranded locally or tell the user to push.
