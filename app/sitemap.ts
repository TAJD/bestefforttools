import { MetadataRoute } from 'next'
import config from '@/config'
import { EXERCISE_LIBRARY } from '@/lib/exerciseData'
import { WORKOUT_TEMPLATES } from '@/lib/workoutTemplates'
import { getAllPostsMetadata } from '@/lib/blog'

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
      url: `${config.appUrl}/exercises`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    },
    {
      url: `${config.appUrl}/workout-templates`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.7,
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
      url: `${config.appUrl}/timer`,
      lastModified: new Date(),
      changeFrequency: 'monthly' as const,
      priority: 0.5,
    },
    {
      url: `${config.appUrl}/blog`,
      lastModified: new Date(),
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    },
  ]

  // Add individual exercise pages
  const exercisePages = EXERCISE_LIBRARY.map((exercise) => ({
    url: `${config.appUrl}/exercises/${exercise.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  // Add workout template pages
  const templatePages = WORKOUT_TEMPLATES.map((template) => ({
    url: `${config.appUrl}/workout-templates/${template.slug}`,
    lastModified: new Date(),
    changeFrequency: 'monthly' as const,
    priority: 0.6,
  }))

  // Add blog post pages
  const blogPosts = getAllPostsMetadata()
  const blogPages = blogPosts.map((post) => ({
    url: `${config.appUrl}/blog/${post.slug}`,
    lastModified: new Date(post.date),
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  return [...staticRoutes, ...exercisePages, ...templatePages, ...blogPages]
}
