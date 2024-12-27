import { MetadataRoute } from 'next'
import config from '@/config'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${config.appUrl}/`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
    },
    {
      url: `${config.appUrl}/workouts`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
    },
    {
      url: `${config.appUrl}/timer`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
    },
    {
      url: `${config.appUrl}/deckofcards`,
      lastModified: new Date(),
      changeFrequency: 'weekly',
    },
  ]
}
