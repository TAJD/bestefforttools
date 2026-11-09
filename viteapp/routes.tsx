import {
  getAllPostsMetadata,
  getAllTags,
  getAllCategories,
  getPostBySlug,
  resolveTaxonomyLabel,
} from '@/lib/blog'
import { getDailyWodByDate, listDailyWodDates } from '@/lib/dailyWodArchive'
import { enrichDailyWod } from '@/lib/dailyWodEnrichment'
import {
  getDailyKettlebellSnapshot,
  listDailyKettlebellDates,
} from '@/lib/dailyKettlebellSnapshots'
import { FORMAT_LABELS } from '@/lib/dailyWodEnrichmentContent'
import { buildHyroxWodShareSpec } from '@/lib/hyroxWodSharePayload'
import { hyroxWodFeedAlternates } from '@/lib/seoConfigs'
import { slugify } from '@/lib/slugify'
import { getSEOTags } from '@/lib/seo'
import { seoConfigs } from '@/lib/seoConfigs'
import config from '@/config'
import {
  clientRoutes,
  loaders,
  normalizePath,
  type PageLoader,
  type RouteKey,
} from './clientRoutes'
import { renderHeadTags } from './seoHead'

function fitDescription(text: string, max = 160): string {
  if (text.length <= max) return text
  const cut = text.slice(0, max - 1)
  return `${cut.slice(0, cut.lastIndexOf(' '))}…`
}

const SHORT_DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

export interface RouteEntry {
  /** Concrete URL path, e.g. "/blog/my-post". No trailing slash except "/". */
  path: string
  /** Resolves the page component; awaited before render so the prerenderer never emits a Suspense fallback. */
  load: PageLoader
  params: Record<string, string>
  head: string
  key: RouteKey
}

export interface RouteDef {
  /** Path template, e.g. "/blog/:slug". Static routes have no params. */
  pattern: string
  load: PageLoader
  /** Static fanout — the set of concrete param combinations to prerender. Omit for a single static route. */
  getStaticParams?: () => Record<string, string>[]
  /** Per-route <head> tags (title, description, canonical, OG, JSON-LD stays in the page body). */
  getHead: (params: Record<string, string>) => string
}

export const routeDefs: RouteDef[] = [
  {
    pattern: '/',
    load: loaders.Home,
    getHead: () => renderHeadTags(seoConfigs.home, `${config.appUrl}/opengraph-image.png`),
  },
  {
    pattern: '/blog/:slug',
    load: loaders.BlogPost,
    getStaticParams: () => getAllPostsMetadata().map((post) => ({ slug: post.slug })),
    getHead: (params) => {
      const post = getPostBySlug(params.slug)
      const base = getSEOTags({
        title: post ? `${post.title} | Iron Volume Blog` : 'Post Not Found',
        description: post?.description,
        canonicalUrlRelative: `/blog/${params.slug}`,
      })
      if (!post) return renderHeadTags(base)
      const meta = {
        ...base,
        openGraph: {
          ...base.openGraph,
          title: post.title,
          type: 'article' as const,
          publishedTime: post.date,
          authors: [post.author],
          tags: post.tags,
        },
        twitter: { ...base.twitter, title: post.title },
      }
      const ogImage = `${config.appUrl}/blog/${params.slug}/opengraph-image.png`
      return renderHeadTags(meta, ogImage)
    },
  },
  {
    pattern: '/blog/tag/:tag',
    load: loaders.BlogTag,
    getStaticParams: () => getAllTags().map((tag) => ({ tag: slugify(tag) })),
    getHead: (params) => {
      const tag = resolveTaxonomyLabel(params.tag, getAllTags) ?? params.tag
      const meta = getSEOTags({
        title: `${tag} Posts | Iron Volume Blog`,
        description: `All blog posts tagged with ${tag}. Expert fitness guides and training tips.`,
        canonicalUrlRelative: `/blog/tag/${params.tag}`,
      })
      return renderHeadTags(meta)
    },
  },
  {
    pattern: '/hyrox-wod/:date',
    load: loaders.DailyWod,
    getStaticParams: () => listDailyWodDates().map((date) => ({ date })),
    getHead: (params) => {
      const snapshot = getDailyWodByDate(params.date)
      if (!snapshot) {
        return renderHeadTags(
          getSEOTags({
            title: `HYROX WOD of the Day — ${params.date} | Iron Volume`,
            canonicalUrlRelative: `/hyrox-wod/${params.date}`,
          })
        )
      }
      const shortDateLabel = SHORT_DATE_FORMAT.format(new Date(`${params.date}T00:00:00Z`))
      const enrichment = enrichDailyWod(snapshot.workout, snapshot.setup, shortDateLabel)
      const stationNames = enrichment.splitTargets.map((t) => t.station)
      const title = `HYROX WOD ${shortDateLabel}: ${FORMAT_LABELS[snapshot.setup.format]} · ${stationNames.join(', ')}`
      const card = buildHyroxWodShareSpec({
        workout: snapshot.workout,
        format: snapshot.setup.format,
        exerciseIds: snapshot.setup.exerciseIds,
        durationMinutes: snapshot.setup.durationMinutes!,
        intervalSeconds: snapshot.setup.intervalSeconds!,
        workSeconds: snapshot.setup.workSeconds!,
        restSeconds: snapshot.setup.restSeconds!,
        totalRounds: snapshot.setup.totalRounds!,
        seed: snapshot.seed,
      }).card
      const description = `${card.eyebrow}. ${enrichment.scalingNotes[0]?.note ?? ''}`
        .trim()
        .slice(0, 160)
      const meta = getSEOTags({
        title,
        description,
        canonicalUrlRelative: `/hyrox-wod/${params.date}`,
      })
      const feedLinks = hyroxWodFeedAlternates
        .map(
          (feed) =>
            `<link rel="alternate" type="application/rss+xml" title="${feed.title}" href="${config.appUrl}${feed.url}" />`
        )
        .join('\n    ')
      return `${renderHeadTags(meta)}\n    ${feedLinks}`
    },
  },
  {
    pattern: '/kettlebell-wod/:date',
    load: loaders.DailyKettlebellWod,
    getStaticParams: () => listDailyKettlebellDates().map((date) => ({ date })),
    getHead: (params) => {
      const snapshot = getDailyKettlebellSnapshot(params.date)
      if (!snapshot) {
        return renderHeadTags(
          getSEOTags({
            title: `Kettlebell Complex of the Day — ${params.date} | Iron Volume`,
            canonicalUrlRelative: `/kettlebell-wod/${params.date}`,
          })
        )
      }
      const shortDateLabel = SHORT_DATE_FORMAT.format(new Date(`${params.date}T00:00:00Z`))
      const movements = snapshot.complex.steps.map((step) => step.displayName)
      const bells = snapshot.setup.bells === 'double' ? 'Two bells' : 'One bell'
      const meta = getSEOTags({
        title: `Kettlebell Complex ${shortDateLabel}: ${snapshot.complex.name} | Iron Volume`,
        description: fitDescription(
          `${bells}, ${movements.length} movements, the bell never touches down: ${movements.join(', ')}.`
        ),
        canonicalUrlRelative: `/kettlebell-wod/${params.date}`,
      })
      return renderHeadTags(meta)
    },
  },
  {
    pattern: '/deckofcards',
    load: loaders.DeckOfCards,
    getHead: () =>
      renderHeadTags(
        getSEOTags({
          title: 'Deck of Cards Workout Generator | Free Random WOD Builder | Iron Volume',
          description:
            "Build unpredictable workouts with Iron Volume's free deck of cards workout generator. Assign exercises to suits, draw cards, and let chance determine your reps — no equipment needed.",
          canonicalUrlRelative: '/deckofcards',
        })
      ),
  },
  {
    pattern: '/kettlebell-complex-generator',
    load: loaders.KettlebellComplexGenerator,
    getHead: () => renderHeadTags(seoConfigs.kettlebellComplex),
  },
  {
    pattern: '/athx-benchmark-calculator',
    load: loaders.AthxBenchmarkCalculator,
    getHead: () =>
      renderHeadTags(
        seoConfigs.athxBenchmark,
        `${config.appUrl}/athx-benchmark-calculator/opengraph-image.png`
      ),
  },
  {
    pattern: '/hyrox-pacing-calculator',
    load: loaders.HyroxPacingCalculator,
    getHead: () =>
      renderHeadTags(
        seoConfigs.hyroxPacing,
        `${config.appUrl}/hyrox-pacing-calculator/opengraph-image.png`
      ),
  },
  {
    pattern: '/core-activation',
    load: loaders.CoreActivationPage,
    getHead: () => renderHeadTags(seoConfigs.coreActivation),
  },
  {
    pattern: '/hyrox-workout-generator',
    load: loaders.HyroxWorkoutGenerator,
    getHead: () => renderHeadTags(seoConfigs.hyroxworkouts),
  },
  {
    pattern: '/hyrox-wod',
    load: loaders.HyroxWod,
    getHead: () => renderHeadTags(seoConfigs.hyroxWod),
  },
  {
    pattern: '/kettlebell-wod',
    load: loaders.KettlebellWod,
    getHead: () => renderHeadTags(seoConfigs.kettlebellWod),
  },
  {
    pattern: '/about',
    load: loaders.About,
    getHead: () => {
      const meta = getSEOTags({
        title: 'About Iron Volume | Free Workout Generator',
        description:
          'Learn about Iron Volume - free workout generator for CrossFit, HYROX, and functional fitness athletes.',
        canonicalUrlRelative: '/about',
      })
      return renderHeadTags(meta)
    },
  },
  {
    pattern: '/updates',
    load: loaders.Updates,
    getHead: () =>
      renderHeadTags(
        getSEOTags({
          title: "What's New | Iron Volume",
          description:
            'Release notes for Iron Volume: new workout tools, features and fixes, newest first.',
          canonicalUrlRelative: '/updates',
        })
      ),
  },
  {
    pattern: '/open-source',
    load: loaders.OpenSource,
    getHead: () =>
      renderHeadTags(
        getSEOTags({
          title: 'Open Source Credits | Iron Volume',
          description:
            'The open source software, fonts and build tools behind Iron Volume, with their licenses.',
          canonicalUrlRelative: '/open-source',
        })
      ),
  },
  {
    pattern: '/blog',
    load: loaders.Blog,
    getHead: () => {
      const meta = getSEOTags({
        title: 'Fitness Blog - Training Guides & Workout Tips | Iron Volume',
        description:
          'Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice for athletes.',
        canonicalUrlRelative: '/blog',
      })
      return renderHeadTags(meta, `${config.appUrl}/blog/opengraph-image.png`)
    },
  },
  {
    pattern: '/blog/category/:category',
    load: loaders.BlogCategory,
    getStaticParams: () => getAllCategories().map((category) => ({ category: slugify(category) })),
    getHead: (params) => {
      const label = resolveTaxonomyLabel(params.category, getAllCategories) ?? params.category
      const meta = getSEOTags({
        title: `${label} | Iron Volume Blog`,
        description: `All ${label} blog posts. Expert fitness guides and training tips.`,
        canonicalUrlRelative: `/blog/category/${params.category}`,
      })
      return renderHeadTags(meta)
    },
  },
  {
    pattern: '/feedback',
    load: loaders.Feedback,
    getHead: () => {
      const meta = getSEOTags({
        title: 'Feedback',
        description: 'Provide feedback on Iron Volume.',
        canonicalUrlRelative: '/feedback',
        robots: { index: false, follow: true },
      })
      return renderHeadTags(meta)
    },
  },
  {
    pattern: '/goals',
    load: loaders.Goals,
    getHead: () =>
      renderHeadTags(
        getSEOTags({
          title: 'Goals | Iron Volume',
          description:
            'Set weekly session, monthly volume, and streak targets. Progress bars hydrate from local history — no account, no cloud.',
          canonicalUrlRelative: '/goals',
          robots: { index: false, follow: true },
        })
      ),
  },
  {
    pattern: '/history',
    load: loaders.History,
    getHead: () =>
      renderHeadTags(
        getSEOTags({
          title: 'Workout History | Iron Volume',
          description:
            'See your recent workouts, current and longest streak, and a 30-day activity chart. Built from local history — no account required.',
          canonicalUrlRelative: '/history',
          robots: { index: false, follow: true },
        })
      ),
  },
  {
    pattern: '/profile',
    load: loaders.Profile,
    getHead: () =>
      renderHeadTags(
        getSEOTags({
          title: 'Profile | Iron Volume',
          description: 'Your local fitness profile — height, weight, age. Never sent to a server.',
          canonicalUrlRelative: '/profile',
          robots: { index: false, follow: true },
        })
      ),
  },
  {
    pattern: '/settings/reset',
    load: loaders.SettingsReset,
    getHead: () =>
      renderHeadTags(
        getSEOTags({
          canonicalUrlRelative: '/settings/reset',
          robots: { index: false, follow: false },
        })
      ),
  },
  {
    pattern: '/workout-generator',
    load: loaders.WorkoutGeneratorPage,
    getHead: () => renderHeadTags(seoConfigs.workouts),
  },
]

function fillPattern(pattern: string, params: Record<string, string>): string {
  return pattern
    .split('/')
    .map((segment) => (segment.startsWith(':') ? params[segment.slice(1)] : segment))
    .join('/')
}

let allRoutesCache: RouteEntry[] | undefined

/** Expands every route definition's static fanout into concrete, renderable routes. Route data is static, so the result is computed once and cached. */
export function getAllRoutes(): RouteEntry[] {
  if (!allRoutesCache) {
    const keyByPattern = new Map(clientRoutes.map((r) => [r.pattern, r.key]))
    allRoutesCache = routeDefs.flatMap((def) => {
      const key = keyByPattern.get(def.pattern)
      if (!key) throw new Error(`routes: no client route declared for pattern ${def.pattern}`)
      if (!def.getStaticParams) {
        return [{ path: def.pattern, load: def.load, params: {}, head: def.getHead({}), key }]
      }
      return def.getStaticParams().map((params) => ({
        path: fillPattern(def.pattern, params),
        load: def.load,
        params,
        head: def.getHead(params),
        key,
      }))
    })
  }
  return allRoutesCache
}

export function matchRoute(urlPath: string): RouteEntry | undefined {
  const normalized = normalizePath(urlPath)
  return getAllRoutes().find((route) => route.path === normalized)
}
