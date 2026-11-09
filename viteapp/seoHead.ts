import config from '@/config'

type TitleLike = string | { default?: string; absolute?: string; template?: string | null }

type RobotsLike = string | { index?: boolean; follow?: boolean } | null

interface SeoMeta {
  title?: TitleLike
  description?: string
  robots?: RobotsLike
  openGraph?: {
    title?: TitleLike
    description?: string
    url?: string
    siteName?: string
    locale?: string
    type?: string
    publishedTime?: string
    authors?: string[]
    tags?: string[]
  }
  twitter?: { card?: string; title?: TitleLike; description?: string }
  alternates?: { canonical?: string; types?: Record<string, string> }
}

function toAbsolute(urlOrPath: string): string {
  return new URL(urlOrPath, config.appUrl).toString()
}

function resolveTitle(title: TitleLike | undefined): string | undefined {
  if (typeof title === 'string') return title
  return title?.absolute ?? title?.default
}

function resolveRobots(robots: RobotsLike | undefined): string | undefined {
  if (typeof robots === 'string') return robots
  if (!robots) return undefined
  return [
    robots.index === false ? 'noindex' : 'index',
    robots.follow === false ? 'nofollow' : 'follow',
  ].join(',')
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

const DEFAULT_OG_IMAGE = '/opengraph-image.png'

export function renderHeadTags(
  meta: SeoMeta,
  ogImage: string = toAbsolute(DEFAULT_OG_IMAGE)
): string {
  const tags: string[] = []

  const title = resolveTitle(meta.title)
  if (title) tags.push(`<title>${escapeHtml(title)}</title>`)
  if (meta.description) {
    tags.push(`<meta name="description" content="${escapeHtml(meta.description)}" />`)
  }
  const robots = resolveRobots(meta.robots)
  if (robots) {
    tags.push(`<meta name="robots" content="${escapeHtml(robots)}" />`)
  }
  tags.push(`<link rel="manifest" href="/manifest.webmanifest" />`)
  if (meta.alternates?.canonical) {
    tags.push(
      `<link rel="canonical" href="${escapeHtml(toAbsolute(meta.alternates.canonical))}" />`
    )
  }
  const ogTitle = resolveTitle(meta.openGraph?.title)
  if (ogTitle) {
    tags.push(`<meta property="og:title" content="${escapeHtml(ogTitle)}" />`)
  }
  if (meta.openGraph?.description) {
    tags.push(
      `<meta property="og:description" content="${escapeHtml(meta.openGraph.description)}" />`
    )
  }
  if (meta.openGraph?.url) {
    tags.push(`<meta property="og:url" content="${escapeHtml(meta.openGraph.url)}" />`)
  }
  if (meta.openGraph?.siteName) {
    tags.push(`<meta property="og:site_name" content="${escapeHtml(meta.openGraph.siteName)}" />`)
  }
  if (meta.openGraph?.locale) {
    tags.push(`<meta property="og:locale" content="${escapeHtml(meta.openGraph.locale)}" />`)
  }
  if (meta.openGraph) {
    tags.push(
      `<meta property="og:type" content="${escapeHtml(meta.openGraph.type ?? 'website')}" />`
    )
  }
  if (meta.openGraph?.type === 'article') {
    if (meta.openGraph.publishedTime) {
      tags.push(
        `<meta property="article:published_time" content="${escapeHtml(meta.openGraph.publishedTime)}" />`
      )
    }
    for (const author of meta.openGraph.authors ?? []) {
      tags.push(`<meta property="article:author" content="${escapeHtml(author)}" />`)
    }
    for (const tag of meta.openGraph.tags ?? []) {
      tags.push(`<meta property="article:tag" content="${escapeHtml(tag)}" />`)
    }
  }
  if (ogImage) {
    tags.push(`<meta property="og:image" content="${escapeHtml(ogImage)}" />`)
    tags.push(`<meta name="twitter:image" content="${escapeHtml(ogImage)}" />`)
  }
  if (meta.twitter?.card) {
    tags.push(`<meta name="twitter:card" content="${escapeHtml(meta.twitter.card)}" />`)
  }
  const twitterTitle = resolveTitle(meta.twitter?.title)
  if (twitterTitle) {
    tags.push(`<meta name="twitter:title" content="${escapeHtml(twitterTitle)}" />`)
  }
  if (meta.twitter?.description) {
    tags.push(
      `<meta name="twitter:description" content="${escapeHtml(meta.twitter.description)}" />`
    )
  }
  if (meta.alternates?.types) {
    for (const [type, url] of Object.entries(meta.alternates.types)) {
      tags.push(
        `<link rel="alternate" type="${escapeHtml(type)}" href="${escapeHtml(toAbsolute(url))}" />`
      )
    }
  }

  return tags.join('\n    ')
}
