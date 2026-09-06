import type { ComponentType } from 'react'

export type PageProps = { params: Record<string, string> }
export type PageLoader = () => Promise<{ default: ComponentType<PageProps> }>

/**
 * Per-page dynamic imports. Rollup gives each its own chunk, so a visitor
 * downloads only the page they asked for. Both entries resolve a loader before
 * rendering rather than relying on Suspense — the prerenderer needs finished
 * markup, and hydration must not swap in a fallback over the served HTML.
 */
export const loaders = {
  Home: () => import('./pages/Home').then((m) => ({ default: m.Home })),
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
  HyroxWorkoutGenerator: () =>
    import('./pages/HyroxWorkoutGenerator').then((m) => ({ default: m.HyroxWorkoutGenerator })),
  HyroxWod: () => import('./pages/HyroxWod').then((m) => ({ default: m.HyroxWod })),
  BlogPost: () => import('./pages/BlogPost').then((m) => ({ default: m.BlogPost })),
  BlogTag: () => import('./pages/BlogTag').then((m) => ({ default: m.BlogTag })),
  DailyWod: () => import('./pages/DailyWod').then((m) => ({ default: m.DailyWod })),
  About: () => import('./pages/About').then((m) => ({ default: m.About })),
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
  { pattern: '/about', key: 'About' },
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
