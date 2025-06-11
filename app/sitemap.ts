import { MetadataRoute } from 'next'
import config from '@/config'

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

  return staticRoutes
}
