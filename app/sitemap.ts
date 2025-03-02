import { MetadataRoute } from 'next'
import config from '@/config'

import { getAllPosts } from '@/lib/blog'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const staticRoutes = [
    {
      url: `${config.appUrl}`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
    },
    {
      url: `${config.appUrl}/workouts`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
    },
    {
      url: `${config.appUrl}/timer`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
    },
    {
      url: `${config.appUrl}/deckofcards`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
    },
  ]

  const posts = await getAllPosts()

  const postRoutes = posts.map((post) => ({
    url: `${config.appUrl}/blog/${post.slug}`,
    lastModified: post.date ? new Date(post.date) : new Date(),
    changeFrequency: 'weekly' as const,
  }))

  return [...staticRoutes, ...postRoutes]
}