import fs from 'node:fs'
import path from 'node:path'
import config from '../config'
import { getAllPostsMetadata, getAllCategories, getAllTags } from '../lib/blog'
import { slugify } from '../lib/slugify'
import {
  getDailyKettlebellSnapshot,
  listDailyKettlebellDates,
} from '../lib/dailyKettlebellSnapshots'
import { getDailyWodByDate, listDailyWodDates } from '../lib/dailyWodArchive'
import { APP_UPDATES } from '../content/updates'

const outDir = path.join(process.cwd(), 'dist')

const STATIC_CONTENT_DATE = new Date('2026-09-01')

interface SitemapEntry {
  url: string
  lastModified: Date
  changeFrequency: string
  priority: number
}

function buildSitemapEntries(): SitemapEntry[] {
  const staticRoutes: SitemapEntry[] = [
    {
      url: `${config.appUrl}`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly',
      priority: 1.0,
    },
    {
      url: `${config.appUrl}/workout-generator`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${config.appUrl}/hyrox-workout-generator`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/hyrox-wod`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/hyrox-pacing-calculator`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/athx-benchmark-calculator`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/kettlebell-complex-generator`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/kettlebell-wod`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'daily',
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/about`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'monthly',
      priority: 0.6,
    },
    {
      url: `${config.appUrl}/updates`,
      lastModified: new Date(`${APP_UPDATES[0].date}T00:00:00Z`),
      changeFrequency: 'weekly',
      priority: 0.5,
    },
    {
      url: `${config.appUrl}/open-source`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'monthly',
      priority: 0.3,
    },
    {
      url: `${config.appUrl}/deckofcards`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly',
      priority: 0.6,
    },
    {
      url: `${config.appUrl}/core-activation`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'daily',
      priority: 0.7,
    },
  ]

  const datedWodPages = listDailyWodDates()
    .map((dateKey) => getDailyWodByDate(dateKey))
    .filter((snapshot): snapshot is NonNullable<typeof snapshot> => snapshot !== null)
    .map((snapshot) => ({
      url: `${config.appUrl}/hyrox-wod/${snapshot.dateKey}`,
      lastModified: new Date(snapshot.generatedAt),
      changeFrequency: 'yearly',
      priority: 0.5,
    }))

  const datedKettlebellPages = listDailyKettlebellDates()
    .map((dateKey) => getDailyKettlebellSnapshot(dateKey))
    .filter((snapshot): snapshot is NonNullable<typeof snapshot> => snapshot !== null)
    .map((snapshot) => ({
      url: `${config.appUrl}/kettlebell-wod/${snapshot.dateKey}`,
      lastModified: new Date(snapshot.generatedAt),
      changeFrequency: 'yearly',
      priority: 0.5,
    }))

  const blogPosts = getAllPostsMetadata()
  const blogPages = blogPosts.map((post) => ({
    url: `${config.appUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updated ?? post.date),
    changeFrequency: 'monthly',
    priority: 0.7,
  }))

  const mostRecentPostDate =
    blogPosts.length > 0
      ? new Date(
          Math.max(...blogPosts.map((post) => new Date(post.updated ?? post.date).getTime()))
        )
      : STATIC_CONTENT_DATE

  const blogIndexPage = {
    url: `${config.appUrl}/blog`,
    lastModified: mostRecentPostDate,
    changeFrequency: 'weekly',
    priority: 0.8,
  }

  const categories = getAllCategories()
  const categoryPages = categories.map((category) => {
    const postsInCategory = blogPosts.filter((post) => post.category === category)
    const lastModified =
      postsInCategory.length > 0
        ? new Date(
            Math.max(
              ...postsInCategory.map((post) => new Date(post.updated ?? post.date).getTime())
            )
          )
        : mostRecentPostDate
    return {
      url: `${config.appUrl}/blog/category/${slugify(category)}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.5,
    }
  })

  const tags = getAllTags()
  const tagPages = tags.map((tag) => {
    const postsWithTag = blogPosts.filter((post) =>
      post.tags.some((t) => slugify(t) === slugify(tag))
    )
    const lastModified =
      postsWithTag.length > 0
        ? new Date(
            Math.max(...postsWithTag.map((post) => new Date(post.updated ?? post.date).getTime()))
          )
        : mostRecentPostDate
    return {
      url: `${config.appUrl}/blog/tag/${slugify(tag)}`,
      lastModified,
      changeFrequency: 'weekly',
      priority: 0.4,
    }
  })

  return [
    ...staticRoutes,
    ...datedWodPages,
    ...datedKettlebellPages,
    blogIndexPage,
    ...blogPages,
    ...categoryPages,
    ...tagPages,
  ]
}

function renderSitemapXml(entries: SitemapEntry[]): string {
  const urls = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${entry.url}</loc>\n    <lastmod>${entry.lastModified.toISOString()}</lastmod>\n    <changefreq>${entry.changeFrequency}</changefreq>\n    <priority>${entry.priority}</priority>\n  </url>`
    )
    .join('\n')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`
}

function renderRobotsTxt(): string {
  return `User-Agent: *\nAllow: /\n\nSitemap: ${config.appUrl}/sitemap.xml\n`
}

function renderManifest(): string {
  return JSON.stringify({
    name: config.appTitle,
    short_name: 'Iron Volume',
    description: config.appDescription,
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait',
    background_color: '#f5f1e8',
    theme_color: '#0a0a0a',
    categories: ['health', 'fitness', 'sports'],
    icons: [
      {
        src: '/web-app-manifest-192x192.png',
        sizes: '192x192',
        type: 'image/png',
        purpose: 'maskable',
      },
      {
        src: '/web-app-manifest-512x512.png',
        sizes: '512x512',
        type: 'image/png',
        purpose: 'maskable',
      },
      { src: '/favicon.svg', sizes: 'any', type: 'image/svg+xml' },
    ],
    shortcuts: [
      {
        name: 'Workout Generator',
        url: '/workout-generator',
        description: 'Generate a custom WOD',
      },
      {
        name: 'HYROX Generator',
        url: '/hyrox-workout-generator',
        description: 'Generate a HYROX-style training session',
      },
      { name: 'HYROX WOD of the Day', url: '/hyrox-wod', description: "Today's shared HYROX WOD" },
      { name: 'Core Activation', url: '/core-activation', description: 'Daily core routine' },
    ],
  })
}

function main() {
  fs.mkdirSync(outDir, { recursive: true })
  fs.writeFileSync(path.join(outDir, 'sitemap.xml'), renderSitemapXml(buildSitemapEntries()))
  fs.writeFileSync(path.join(outDir, 'robots.txt'), renderRobotsTxt())
  fs.writeFileSync(path.join(outDir, 'manifest.webmanifest'), renderManifest())
  console.log('generated sitemap.xml, robots.txt, manifest.webmanifest')
}

main()
