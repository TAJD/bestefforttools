import { MetadataRoute } from 'next'
import config from '@/config'
import { getAllPostsMetadata, getAllCategories, getAllTags } from '@/lib/blog'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    {
      url: `${config.appUrl}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 1.0,
    },
    {
      url: `${config.appUrl}/workout-generator`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.9,
    },
    {
      url: `${config.appUrl}/hyrox-workout-generator`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/hyrox-pacing-calculator`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
    {
      url: `${config.appUrl}/athx-benchmark-calculator`,
      lastModified: new Date(),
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
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    },
    {
      url: `${config.appUrl}/deckofcards`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.6,
    },
    {
      url: `${config.appUrl}/core-activation`,
      lastModified: new Date(),
      changeFrequency: 'daily' as const,
      priority: 0.7,
    },
    {
      url: `${config.appUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
  ]

  // Blog post pages
  const blogPosts = getAllPostsMetadata()
  const blogPages = blogPosts.map((post) => ({
    url: `${config.appUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  // Blog category pages
  const categories = getAllCategories()
  const categoryPages = categories.map((category) => ({
    url: `${config.appUrl}/blog/category/${encodeURIComponent(category.toLowerCase())}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.5,
  }))

  // Blog tag pages
  const tags = getAllTags()
  const tagPages = tags.map((tag) => ({
    url: `${config.appUrl}/blog/tag/${encodeURIComponent(tag.toLowerCase())}`,
    lastModified: new Date(),
    changeFrequency: 'weekly' as const,
    priority: 0.4,
  }))

  // Excluded (noindex): /history, /goals, /profile, /settings/reset, /feedback (disallowed in robots.txt)
  return [...staticRoutes, ...blogPages, ...categoryPages, ...tagPages]
}
