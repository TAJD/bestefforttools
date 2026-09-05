import config from '@/config'

type TitleLike = string | { default?: string; absolute?: string; template?: string | null }

interface SeoMeta {
  title?: TitleLike
  description?: string
  openGraph?: { title?: TitleLike; description?: string; url?: string }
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

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

export function renderHeadTags(meta: SeoMeta, ogImage?: string): string {
  const tags: string[] = []

  const title = resolveTitle(meta.title)
  if (title) tags.push(`<title>${escapeHtml(title)}</title>`)
  if (meta.description) {
    tags.push(`<meta name="description" content="${escapeHtml(meta.description)}" />`)
  }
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
  if (meta.openGraph) {
    tags.push(`<meta property="og:type" content="website" />`)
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
