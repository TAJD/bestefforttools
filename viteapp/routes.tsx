import type { ComponentType } from 'react'
import { getAllPostsMetadata, getAllTags } from '@/lib/blog'
import { listDailyWodDates } from '@/lib/dailyWodArchive'
import { slugify } from '@/lib/slugify'
import { Home } from './pages/Home'
import { BlogPost } from './pages/BlogPost'
import { BlogTag } from './pages/BlogTag'
import { DailyWod } from './pages/DailyWod'

export interface RouteEntry {
  /** Concrete URL path, e.g. "/blog/my-post". No trailing slash except "/". */
  path: string
  Component: ComponentType<{ params: Record<string, string> }>
  params: Record<string, string>
}

export interface RouteDef {
  /** Path template, e.g. "/blog/:slug". Static routes have no params. */
  pattern: string
  Component: ComponentType<{ params: Record<string, string> }>
  /** Static fanout — the set of concrete param combinations to prerender. Omit for a single static route. */
  getStaticParams?: () => Record<string, string>[]
}

const routeDefs: RouteDef[] = [
  { pattern: '/', Component: Home },
  {
    pattern: '/blog/:slug',
    Component: BlogPost,
    getStaticParams: () => getAllPostsMetadata().map((post) => ({ slug: post.slug })),
  },
  {
    pattern: '/blog/tag/:tag',
    Component: BlogTag,
    getStaticParams: () => getAllTags().map((tag) => ({ tag: slugify(tag) })),
  },
  {
    pattern: '/hyrox-wod/:date',
    Component: DailyWod,
    getStaticParams: () => listDailyWodDates().map((date) => ({ date })),
  },
]

function fillPattern(pattern: string, params: Record<string, string>): string {
  return pattern
    .split('/')
    .map((segment) => (segment.startsWith(':') ? params[segment.slice(1)] : segment))
    .join('/')
}

/** Expands every route definition's static fanout into concrete, renderable routes. */
export function getAllRoutes(): RouteEntry[] {
  return routeDefs.flatMap((def) => {
    if (!def.getStaticParams) {
      return [{ path: def.pattern, Component: def.Component, params: {} }]
    }
    return def.getStaticParams().map((params) => ({
      path: fillPattern(def.pattern, params),
      Component: def.Component,
      params,
    }))
  })
}

export function matchRoute(urlPath: string): RouteEntry | undefined {
  return getAllRoutes().find((route) => route.path === urlPath)
}
