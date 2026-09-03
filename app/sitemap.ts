import { MetadataRoute } from 'next'
import config from '@/config'
import { getAllPostsMetadata, getAllCategories, getAllTags } from '@/lib/blog'
import { slugify } from '@/lib/slugify'
import { getDailyWodByDate, listDailyWodDates } from '@/lib/dailyWodArchive'

const STATIC_CONTENT_DATE = new Date('2026-09-01')

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    {
      url: `${config.appUrl}`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly' as const,
      priority: 1.0,
    },
    {
      url: `${config.appUrl}/workout-generator`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${config.appUrl}/hyrox-workout-generator`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/hyrox-wod`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'daily' as const,
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/hyrox-pacing-calculator`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/athx-benchmark-calculator`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/kettlebell-complex-generator`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/kettlebell-complex-generator`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/about`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${config.appUrl}/deckofcards`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    },
    {
      url: `${config.appUrl}/core-activation`,
      lastModified: STATIC_CONTENT_DATE,
      changeFrequency: 'daily' as const,
      priority: 0.7,
    },
  ]

  const datedWodPages = listDailyWodDates()
    .map((dateKey) => getDailyWodByDate(dateKey))
    .filter((snapshot): snapshot is NonNullable<typeof snapshot> => snapshot !== null)
    .map((snapshot) => ({
      url: `${config.appUrl}/hyrox-wod/${snapshot.dateKey}`,
      lastModified: new Date(snapshot.generatedAt),
      changeFrequency: 'yearly' as const,
      priority: 0.5,
    }))

  const blogPosts = getAllPostsMetadata()
  const blogPages = blogPosts.map((post) => ({
    url: `${config.appUrl}/blog/${post.slug}`,
    lastModified: new Date(post.updated ?? post.date),
    changeFrequency: 'monthly' as const,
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
    changeFrequency: 'weekly' as const,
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
      changeFrequency: 'weekly' as const,
      priority: 0.5,
    }
  })

  const tags = getAllTags()
  const tagPages = tags.map((tag) => {
    const postsWithTag = blogPosts.filter((post) => post.tags.includes(tag))
    const lastModified =
      postsWithTag.length > 0
        ? new Date(
            Math.max(...postsWithTag.map((post) => new Date(post.updated ?? post.date).getTime()))
          )
        : mostRecentPostDate
    return {
      url: `${config.appUrl}/blog/tag/${slugify(tag)}`,
      lastModified,
      changeFrequency: 'weekly' as const,
      priority: 0.4,
    }
  })

  return [
    ...staticRoutes,
    ...datedWodPages,
    blogIndexPage,
    ...blogPages,
    ...categoryPages,
    ...tagPages,
  ]
}
