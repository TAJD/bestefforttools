# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

- `pnpm dev` - Run development server with Turbopack
- `pnpm build` - Build production application
- `pnpm start` - Serve the production build
- `pnpm lint` - Run ESLint (flat config in `eslint.config.mjs`)
- `pnpm format` / `pnpm format:check` - Write / check Prettier formatting
- `pnpm test` - Run tests with Vitest
- `pnpm test:cov` - Run tests with coverage
- `pnpm check` - lint + format:check + test + build

## Vercel

Vercel CLI is installed globally and authenticated as `tajd`. Use for deploy diagnostics — **not** `vercel deploy` without confirmation.

- `vercel ls` — list recent deployments (newest first; status column shows Ready / Building / Error).
- `vercel inspect <url>` — deployment metadata, aliases, build output summary, final status.
- `vercel inspect <url> --logs` — full build log (use this to diagnose Error deploys).
- The Claude Code `vercel:*` skill bundle (status, deployments-cicd, env, etc.) is also installed.

## Environment

Feedback now uses a `mailto:feedback@ironvolume.com` link — no backend or API keys needed.

- `INDEXNOW_KEY` _(optional)_ - Override the static IndexNow key. If unset, defaults to the hard-coded value in `lib/indexnow.ts`. The value MUST match the contents of `public/<key>.txt`.

## IndexNow

IndexNow pings Bing, Yandex, Seznam, Naver, and Yep when URLs change.

- **Key file**: `public/b7e4f2a1c8d39052e6f1a0b3d7c49812.txt` — served at `https://www.ironvolume.com/b7e4f2a1c8d39052e6f1a0b3d7c49812.txt`
- **Utility**: `lib/indexnow.ts` exports `submitUrls(urlList: string[])` — POSTs to `https://api.indexnow.org/indexnow`
- **Submit script**: `pnpm indexnow` (runs `scripts/submit-indexnow.ts`) — derives URLs from `lib/blog.ts` + static routes and calls the utility

**Post-deploy step** (owner action): after every production deploy run `pnpm indexnow` from a machine where the key file is already live at the URL above. IndexNow verifies ownership by fetching that file, so submitting before the deploy is live will result in a 403.

## SEO Analysis Tools

The project includes custom SEO analysis tools for auditing blog posts and live pages.

### Local Blog Analysis

```bash
pnpm seo [slug]
```

Analyzes blog posts from local MDX files in `content/blog/`. Runs 32 checks across 7 categories:

- **Meta**: Title length, description length, keywords
- **Content**: Word count, heading structure, internal/external links, image alt text
- **Structure**: Slug format, URL structure
- **Technical**: Canonical URLs, sitemap inclusion, robots.txt, broken links
- **Social**: OpenGraph readiness, Twitter Card readiness
- **Schema**: BlogPosting schema, breadcrumb schema, FAQ/HowTo opportunities
- **Readability**: Sentence length, paragraph length, passive voice usage

Examples:

```bash
pnpm seo                    # Analyze all blog posts
pnpm seo work-capacity      # Analyze specific post by slug
```

### Live Site Analysis

```bash
pnpm seo:live [url]
```

Fetches and analyzes live pages from the deployed site via sitemap.xml. Validates actual rendered HTML including:

- Meta tags and OpenGraph tags from HTTP responses
- JSON-LD structured data presence
- Canonical URL correctness
- HTTP status codes (catches 404s)

Examples:

```bash
pnpm seo:live                           # Analyze all pages from sitemap
pnpm seo:live https://ironvolume.com/blog/work-capacity  # Analyze specific URL
```

### SEO Configuration

- **Page SEO configs**: `lib/seoConfigs.ts` - Keywords and metadata per page
- **Structured data**: `lib/structuredData.ts` - JSON-LD schema generators
- **SEO utilities**: `lib/seo.ts` - Core SEO tag generation
- **Analyzer engine**: `lib/seoAnalyzer.ts` - All 32 SEO check functions

## Architecture Overview

This is a Next.js 16 fitness app (React 19) called "Iron Volume" that generates randomized workouts. The architecture follows Next.js App Router patterns with these key components:

### Core Workout Generation System

- **Workout Generator**: Main component (`components/WorkoutGenerator.tsx`) that provides UI for configuring and generating workouts
- **Workout Engine**: Core logic in `lib/workoutGenerator.ts` that creates randomized workouts based on focus, type, equipment, and time constraints
- **Exercise Database**: Static exercise data in `lib/workoutConstants.ts` with equipment, modality, and timing metadata

### Specialized HYROX System

- **HYROX Transition Modal**: Specialized component (`components/HyroxTransitionModal.tsx`) for race-specific transition training
- **HYROX Generic Modal**: Flexible component (`components/HyroxGenericModal.tsx`) for custom HYROX workout combinations
- **HYROX Engine**: Complex optimization algorithm in `lib/hyroxWorkoutGenerator.ts` that uses mathematical optimization to create balanced workouts matching target times
- **Genetic Algorithm**: Advanced optimization system (`lib/geneticAlgorithm.ts`) for population-based workout generation with fitness scoring
- **HYROX Database**: Competition-specific exercise data in `lib/hyroxExerciseData.ts`

### API Layer

- **Workout API**: `/api/workouts/route.ts` - RESTful endpoint for generating standard workouts
- **HYROX Transition API**: `/api/hyroxworkouts/route.ts` - Specialized endpoint for HYROX transition workouts
- **HYROX Generic API**: `/api/hyroxgeneric/route.ts` - Endpoint for custom HYROX workout combinations
- All APIs include comprehensive test coverage in corresponding `.test.ts` files

### Additional Features

- **Deck of Cards**: Alternative workout generator (`components/DeckOfCardsWorkoutGenerator.tsx`)
- **Feedback System**: `/feedback` page — a static page with a `mailto:feedback@ironvolume.com` link. No API route or backend.
- **Tutorial / Help**: `components/InteractiveTutorial.tsx`, `HelpTooltip.tsx`, `QuickStartGuide.tsx` — progress persisted in localStorage
- **Blog**: MDX in `content/blog/*.mdx` — frontmatter parsed by gray-matter in `lib/blog.ts`; bodies compiled at build time by `@next/mdx` (configured in `next.config.ts`); rendered at `app/blog/[slug]/page.tsx` via `await import(\`@/content/blog/${slug}.mdx\`)`. Global MDX components (e.g. `YouTubeEmbed`) live in `mdx-components.tsx`at repo root. Frontmatter accepts an optional`faqs: [{question, answer}]` list which becomes FAQPage JSON-LD.
- **Feeds**: `app/feed.xml/route.ts` (RSS) and `app/atom.xml/route.ts` (Atom). Autodiscovery `<link rel="alternate">` tags are emitted via `metadata.alternates.types` in `lib/seo.ts` — both routes appear in `<head>` on every page.
- **PWA**: Web App Manifest at `app/manifest.ts` (Next 16 native `MetadataRoute.Manifest`).
- **History helpers**: `lib/workoutHistory.ts` exposes `loadHistory`, `saveHistoryEntry`, `getCurrentStreak`, `getExerciseFrequency`. Consumed by the home `ContinueLastSession` tile and the per-movement "Repeat n/4" badge in `WorkoutGenerator.tsx`.

### Technical Stack

- Next.js 16 (App Router, Turbopack) + React 19 + TypeScript
- Tailwind CSS + shadcn/ui (Radix primitives)
- next-themes for dark/light/system mode
- React Hook Form + Zod
- Vitest + React Testing Library + jsdom

### Key Configuration

- **Config**: Centralized app configuration in `config.ts`
- **Navigation**: Menu structure defined in `config/navigation.ts`
- **Types**: TypeScript definitions split into domain-specific files (`types/workouts.ts`, `types/hyrox.ts`, etc.)
- **SEO Config**: Page-specific SEO configurations in `lib/seoConfigs.ts`
- **Structured Data**: Comprehensive schema markup in `lib/structuredData.ts`

### UI Component Library

shadcn/ui components live in `components/ui/` with a barrel export at `components/ui/index.ts`:

```typescript
import { Button, Card, Dialog, Input, Select } from '@/components/ui'
```

Conventions: `cn()` from `@/lib/utils` for className merging; variants via `class-variance-authority`; most components use `React.forwardRef`.

## Code Reuse (DRY)

Several of these rules are now mechanically enforced via cofferdam static analysis. `Refactor.DuplicateBlock` flags cross-file copy-paste at the 6-statement threshold. `cofferdam.invariants.toml` encodes layer and import-direction rules, read by `Design.LayerViolation`, `Design.ImportCycle`, and `Design.InvariantViolation`. `Refactor.HyroxRng` (custom plugin in `tools/cofferdam-checks/hyrox-rng/`) flags bare `Math.random()` in the Hyrox engine. Run `pnpm cofferdam` for PR-mode check, `pnpm cofferdam:full` for whole-tree.

Apply the **rule of three**: extract shared logic when the same pattern appears in 3+ call sites, not on the first repeat. Two similar blocks is fine — three is a smell.

When adding new code:

- **Before writing**, search for nearby files solving the same problem (e.g. another modal, another route handler, another permalink encoder). If a near-duplicate exists, prefer extending or extracting over copying.
- **[mechanized via Refactor.DuplicateBlock]** **Modal scaffolding** (Dialog shell, exercise-checkbox grid, loading skeleton) lives in dedicated wrappers — don't recreate it inline. If a wrapper is missing, file a bead rather than letting the duplication grow.
- **API route error handling** follows a fixed shape: `WorkoutValidationError` → 400 `VALIDATION_ERROR`, `SyntaxError` → 400 `PARSE_ERROR`, fallback `console.error` + 500 `INTERNAL_ERROR`. Use the shared helper if one exists; if not and you're authoring the third copy, extract it. _(eligible for a custom cofferdam check)_
- **[mechanized via Refactor.DuplicateBlock — third occurrence triggers automatically]** **Setup-link encoders** (`lib/setupLink.ts`, `lib/hyroxWodSetupLink.ts`) share `URLSearchParams`-bounded-int idioms — reach for the shared util before reinventing it.

When in doubt, leave a `TODO(dry):` comment at the duplication site and file a beads issue instead of premature extraction. **Don't** abstract speculatively for hypothetical future call sites.

Plugin authoring conventions live in `tools/cofferdam-checks/<name>/` (see `hyrox-rng` for the canonical example).

## Gotchas

- **ESLint 9 flat config**: lint script is `eslint .` (not `next lint`, which was removed in Next 16). Config lives in `eslint.config.mjs`.
- **Feedback is now a mailto link.** `NOTION_API_KEY` and `DATABASE_ID` have been removed from the codebase; remove them from Vercel environment variables (preview + production) manually.
- **Turbopack dev** is on by default (`next dev --turbopack`); some webpack-only plugins won't apply.
- **MDX = `@next/mdx`, not `next-mdx-remote`.** `next-mdx-remote/rsc` v6 deadlocks with `ReadableStream is already closed` after 60s under Next 16 + React 19 dev (both Turbopack and webpack — prod SSG is unaffected). Don't reintroduce it. Adding a remark/rehype plugin = `pnpm add` it, then add a STRING-based ref like `['remark-gfm']` to `next.config.ts` — Turbopack rejects imported plugin function refs because loader options must be JSON-serializable.
- **Husky pre-commit shebang.** `.husky/pre-commit` needs `#!/usr/bin/env sh` as its first line or git fails with `Exec format error` on Windows / git-bash.
- **pnpm.overrides don't reach peer-dep auto-installs.** If a vuln is only reached via `peer` edges (check with `pnpm why <pkg>`), the override is silently ignored — add the package as a direct devDependency instead. This is how `esbuild` stays pinned in the tree.
- **Vercel runs `pnpm install --frozen-lockfile`.** Any mismatch between `package.json` and `pnpm-lock.yaml` fails with `ERR_PNPM_OUTDATED_LOCKFILE`. A `pnpm.overrides` entry that disagrees with a direct dep's range counts as a mismatch — keep them consistent or use only one. Verify locally with `pnpm install --frozen-lockfile` before pushing a deps change.
- **Windows worktree cleanup**: `git worktree remove` and PowerShell `Remove-Item -Recurse -Force` both fail on long `node_modules` paths. Use `cmd //c "rd /s /q <path>"` after `git worktree prune`.
- **Hyrox engine uses injectable RNG.** `fisherYatesShuffle`, `solveWithGeneticAlgorithm`, and both `generateHyrox*Workout` functions take an optional `rng: () => number = Math.random`. Thread it through new helpers — don't call `Math.random()` directly inside this code path or you break deterministic-test reproducibility.
- **Cofferdam runs full-tree, in one place, everywhere.** There is a single CI workflow (`.github/workflows/pr-check.yml`, "CI") that runs `pnpm check` on both `pull_request` and `push` to `main`. `pnpm check` builds the project-internal plugins (`pnpm run cofferdam:plugins`) then runs `cofferdam check` full-tree (`pnpm cofferdam` / `pnpm cofferdam:full` are both full-tree — PR-mode `--since` is no longer used anywhere, which avoids the partial-graph false positives, e.g. `Design.OrphanExport` on symbols only reached via dynamic `import()`). The `pre-push` hook runs the SAME gate (`test` + `cofferdam:plugins` + `cofferdam:full`), so green-local = green-CI and cofferdam findings surface before the push, not as a red PR check. The `cofferdam`/`cofferdam:full` scripts pass `--no-cache`: the disk cache has a poisoning bug that intermittently reports every baselined finding as "new" (`N new, 0 baselined`), and `--no-cache` is deterministic at negligible cold cost for this tree. **Plugins must be built or they emit `Warning.PluginLoadFailed`** — `cofferdam:plugins` (used by `check`, pre-push, and CI) is the single source of truth for that build; never hand-roll it. When you intentionally accept new findings, run `pnpm cofferdam:fix` (= `cofferdam baseline write` + clears the `.cofferdam/cache` to avoid the stale-cache poisoning footgun) and commit the updated `.cofferdam/baseline.json`.

<!-- BEGIN BEADS INTEGRATION v:1 profile:minimal hash:7510c1e2 -->

## Beads Issue Tracker

This project uses **bd (beads)** for issue tracking. Run `bd prime` to see full workflow context and commands.

### Quick Reference

```bash
bd ready              # Find available work
bd show <id>          # View issue details
bd update <id> --claim  # Claim work
bd close <id>         # Complete work
```

### Rules

- Use `bd` for ALL task tracking — do NOT use TodoWrite, TaskCreate, or markdown TODO lists
- Run `bd prime` for detailed command reference and session close protocol
- Use `bd remember` for persistent knowledge — do NOT use MEMORY.md files

**Architecture in one line:** issues live in a local Dolt DB; sync uses `refs/dolt/data` on your git remote; `.beads/issues.jsonl` is a passive export. See https://github.com/gastownhall/beads/blob/main/docs/SYNC_CONCEPTS.md for details and anti-patterns.

## Session Completion

**When ending a work session**, you MUST complete ALL steps below. Work is NOT complete until `git push` succeeds.

**MANDATORY WORKFLOW:**

1. **File issues for remaining work** - Create issues for anything that needs follow-up
2. **Run quality gates** (if code changed) - Tests, linters, builds
3. **Update issue status** - Close finished work, update in-progress items
4. **PUSH TO REMOTE** - This is MANDATORY:
   ```bash
   git pull --rebase
   git push
   git status  # MUST show "up to date with origin"
   ```
5. **Clean up** - Clear stashes, prune remote branches
6. **Verify** - All changes committed AND pushed
7. **Hand off** - Provide context for next session

**CRITICAL RULES:**

- Work is NOT complete until `git push` succeeds
- NEVER stop before pushing - that leaves work stranded locally
- NEVER say "ready to push when you are" - YOU must push
- If push fails, resolve and retry until it succeeds
<!-- END BEADS INTEGRATION -->

## Beads — Project Notes

_Kept outside the auto-managed BEADS INTEGRATION block above so `bd init`/sync regeneration does not clobber it._

### Linking children to an epic

`bd dep add <epic> <child>` with the default `blocks` type is rejected (`"epics can only block other epics, not tasks"`). Use the reversed form with the `parent-child` type:

```bash
bd dep add <child-id> <epic-id> --type=parent-child
```

Children then appear under the epic's `CHILDREN` section in `bd show`, with progress bars.

### Storage mode

This repo uses **embedded** Dolt (in-process, no daemon) — migrated from shared-server mode on 2026-05-29. The DB lives in `.beads/embeddeddolt/` (gitignored); `.beads/issues.jsonl` is the git-tracked export. No `bd dolt start` needed. Avoid running `bd` from two worktrees of this repo at once (embedded locks the DB to one process).
