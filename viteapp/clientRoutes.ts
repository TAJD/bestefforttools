import type { ComponentType } from 'react'
import { preloadMDXPost } from './mdxPosts'

const preloadDailyWod = (date?: string) =>
  import('@/lib/dailyWodStore').then((m) => m.preloadDailyWod(date))
const preloadLatestDailyWod = () =>
  import('@/lib/dailyWodStore').then((m) => m.preloadLatestDailyWod())
const preloadDailyKettlebell = (date?: string) =>
  import('@/lib/dailyKettlebellStore').then((m) => m.preloadDailyKettlebell(date))
const preloadLatestDailyKettlebell = () =>
  import('@/lib/dailyKettlebellStore').then((m) => m.preloadLatestDailyKettlebell())

export type PageProps = { params: Record<string, string> }
export type PageLoader = (
  params: Record<string, string>
) => Promise<{ default: ComponentType<PageProps> }>

/**
 * Per-page dynamic imports. Rollup gives each its own chunk, so a visitor
 * downloads only the page they asked for. Both entries resolve a loader before
 * rendering rather than relying on Suspense — the prerenderer needs finished
 * markup, and hydration must not swap in a fallback over the served HTML.
 */
export const loaders = {
  Home: async () => {
    const [page] = await Promise.all([import('./pages/Home'), preloadLatestDailyKettlebell()])
    return { default: page.Home }
  },
  DeckOfCards: () => import('./pages/DeckOfCards').then((m) => ({ default: m.DeckOfCards })),
  KettlebellComplexGenerator: () =>
    import('./pages/KettlebellComplexGenerator').then((m) => ({
      default: m.KettlebellComplexGenerator,
    })),
  AthxBenchmarkCalculator: () =>
    import('./pages/AthxBenchmarkCalculator').then((m) => ({
      default: m.AthxBenchmarkCalculator,
    })),
  HyroxPacingCalculator: () =>
    import('./pages/HyroxPacingCalculator').then((m) => ({ default: m.HyroxPacingCalculator })),
  CoreActivationPage: () =>
    import('./pages/CoreActivation').then((m) => ({ default: m.CoreActivationPage })),
  HyroxWorkoutGenerator: async () => {
    const [page] = await Promise.all([
      import('./pages/HyroxWorkoutGenerator'),
      preloadLatestDailyWod(),
    ])
    return { default: page.HyroxWorkoutGenerator }
  },
  HyroxWod: async () => {
    const [page] = await Promise.all([
      import('./pages/HyroxWod'),
      preloadLatestDailyWod(),
      preloadLatestDailyKettlebell(),
    ])
    return { default: page.HyroxWod }
  },
  KettlebellWod: async () => {
    const [page] = await Promise.all([
      import('./pages/KettlebellWod'),
      preloadLatestDailyKettlebell(),
    ])
    return { default: page.KettlebellWod }
  },
  DailyKettlebellWod: async (params) => {
    const [page] = await Promise.all([
      import('./pages/DailyKettlebellWod'),
      preloadDailyKettlebell(params.date),
    ])
    return { default: page.DailyKettlebellWod }
  },
  BlogPost: async (params) => {
    const [page] = await Promise.all([import('./pages/BlogPost'), preloadMDXPost(params.slug)])
    return { default: page.BlogPost }
  },
  BlogTag: () => import('./pages/BlogTag').then((m) => ({ default: m.BlogTag })),
  DailyWod: async (params) => {
    const [page] = await Promise.all([import('./pages/DailyWod'), preloadDailyWod(params.date)])
    return { default: page.DailyWod }
  },
  About: () => import('./pages/About').then((m) => ({ default: m.About })),
  Updates: () => import('./pages/Updates').then((m) => ({ default: m.Updates })),
  OpenSource: () => import('./pages/OpenSource').then((m) => ({ default: m.OpenSource })),
  Blog: () => import('./pages/Blog').then((m) => ({ default: m.Blog })),
  BlogCategory: () => import('./pages/BlogCategory').then((m) => ({ default: m.BlogCategory })),
  Feedback: () => import('./pages/Feedback').then((m) => ({ default: m.Feedback })),
  Goals: () => import('./pages/Goals').then((m) => ({ default: m.Goals })),
  History: () => import('./pages/History').then((m) => ({ default: m.History })),
  Profile: () => import('./pages/Profile').then((m) => ({ default: m.Profile })),
  SettingsReset: () => import('./pages/SettingsReset').then((m) => ({ default: m.SettingsReset })),
  WorkoutGeneratorPage: () =>
    import('./pages/WorkoutGenerator').then((m) => ({ default: m.WorkoutGeneratorPage })),
} satisfies Record<string, PageLoader>

export type RouteKey = keyof typeof loaders

export type DailyDataFolder = 'daily-wods' | 'daily-kettlebell-wods'

/** The day snapshots each loader above fetches: the route's `:date`, or else the latest. */
export const pageDailyData: Partial<Record<RouteKey, DailyDataFolder[]>> = {
  Home: ['daily-kettlebell-wods'],
  HyroxWorkoutGenerator: ['daily-wods'],
  HyroxWod: ['daily-wods', 'daily-kettlebell-wods'],
  KettlebellWod: ['daily-kettlebell-wods'],
  DailyWod: ['daily-wods'],
  DailyKettlebellWod: ['daily-kettlebell-wods'],
}

/**
 * Manifest keys for the module each loader pulls in, so the prerenderer can
 * emit a modulepreload for the route's own chunk instead of leaving the browser
 * to discover it only after the entry has downloaded and run. `prerender.mjs`
 * fails the build if any of these is missing from the Vite manifest.
 */
export const pageSources: Record<RouteKey, string> = {
  Home: 'viteapp/pages/Home.tsx',
  DeckOfCards: 'viteapp/pages/DeckOfCards.tsx',
  KettlebellComplexGenerator: 'viteapp/pages/KettlebellComplexGenerator.tsx',
  AthxBenchmarkCalculator: 'viteapp/pages/AthxBenchmarkCalculator.tsx',
  HyroxPacingCalculator: 'viteapp/pages/HyroxPacingCalculator.tsx',
  CoreActivationPage: 'viteapp/pages/CoreActivation.tsx',
  HyroxWorkoutGenerator: 'viteapp/pages/HyroxWorkoutGenerator.tsx',
  HyroxWod: 'viteapp/pages/HyroxWod.tsx',
  KettlebellWod: 'viteapp/pages/KettlebellWod.tsx',
  DailyKettlebellWod: 'viteapp/pages/DailyKettlebellWod.tsx',
  BlogPost: 'viteapp/pages/BlogPost.tsx',
  BlogTag: 'viteapp/pages/BlogTag.tsx',
  DailyWod: 'viteapp/pages/DailyWod.tsx',
  About: 'viteapp/pages/About.tsx',
  Updates: 'viteapp/pages/Updates.tsx',
  OpenSource: 'viteapp/pages/OpenSource.tsx',
  Blog: 'viteapp/pages/Blog.tsx',
  BlogCategory: 'viteapp/pages/BlogCategory.tsx',
  Feedback: 'viteapp/pages/Feedback.tsx',
  Goals: 'viteapp/pages/Goals.tsx',
  History: 'viteapp/pages/History.tsx',
  Profile: 'viteapp/pages/Profile.tsx',
  SettingsReset: 'viteapp/pages/SettingsReset.tsx',
  WorkoutGeneratorPage: 'viteapp/pages/WorkoutGenerator.tsx',
}

/**
 * Pattern table, client-safe. The build-time table in `routes.tsx` pairs these
 * patterns with their static fanout and <head>, and pulls in blog content and
 * WOD archives to do it — none of which the browser needs to pick a component.
 */
export const clientRoutes: { pattern: string; key: RouteKey }[] = [
  { pattern: '/', key: 'Home' },
  { pattern: '/blog/:slug', key: 'BlogPost' },
  { pattern: '/blog/tag/:tag', key: 'BlogTag' },
  { pattern: '/hyrox-wod/:date', key: 'DailyWod' },
  { pattern: '/deckofcards', key: 'DeckOfCards' },
  { pattern: '/kettlebell-complex-generator', key: 'KettlebellComplexGenerator' },
  { pattern: '/athx-benchmark-calculator', key: 'AthxBenchmarkCalculator' },
  { pattern: '/hyrox-pacing-calculator', key: 'HyroxPacingCalculator' },
  { pattern: '/core-activation', key: 'CoreActivationPage' },
  { pattern: '/hyrox-workout-generator', key: 'HyroxWorkoutGenerator' },
  { pattern: '/hyrox-wod', key: 'HyroxWod' },
  { pattern: '/kettlebell-wod/:date', key: 'DailyKettlebellWod' },
  { pattern: '/kettlebell-wod', key: 'KettlebellWod' },
  { pattern: '/about', key: 'About' },
  { pattern: '/updates', key: 'Updates' },
  { pattern: '/open-source', key: 'OpenSource' },
  { pattern: '/blog', key: 'Blog' },
  { pattern: '/blog/category/:category', key: 'BlogCategory' },
  { pattern: '/feedback', key: 'Feedback' },
  { pattern: '/goals', key: 'Goals' },
  { pattern: '/history', key: 'History' },
  { pattern: '/profile', key: 'Profile' },
  { pattern: '/settings/reset', key: 'SettingsReset' },
  { pattern: '/workout-generator', key: 'WorkoutGeneratorPage' },
]

export function normalizePath(urlPath: string): string {
  const decoded = decodeURIComponent(urlPath)
  return decoded.length > 1 && decoded.endsWith('/') ? decoded.slice(0, -1) : decoded
}

export interface ClientMatch {
  key: RouteKey
  params: Record<string, string>
}

/**
 * Matches literal segments ahead of `:param` ones so `/blog/category/hyrox`
 * resolves to BlogCategory rather than being swallowed by `/blog/:slug`.
 */
export function matchRoute(urlPath: string): ClientMatch | undefined {
  const segments = normalizePath(urlPath).split('/')
  let best: { match: ClientMatch; literals: number } | undefined

  for (const { pattern, key } of clientRoutes) {
    const patternSegments = pattern.split('/')
    if (patternSegments.length !== segments.length) continue

    const params: Record<string, string> = {}
    let literals = 0
    let ok = true
    for (let i = 0; i < patternSegments.length; i++) {
      const p = patternSegments[i]
      if (p.startsWith(':')) {
        if (!segments[i]) {
          ok = false
          break
        }
        params[p.slice(1)] = segments[i]
      } else if (p === segments[i]) {
        literals++
      } else {
        ok = false
        break
      }
    }
    if (ok && (!best || literals > best.literals)) best = { match: { key, params }, literals }
  }

  return best?.match
}
