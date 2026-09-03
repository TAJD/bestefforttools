import { slugify } from '@/lib/slugify'
import { BLOG_POSTS } from '@/lib/blogContent.generated'

export interface BlogFaq {
  question: string
  answer: string
}

export interface BlogHowToStep {
  name: string
  text: string
}

export interface BlogHowTo {
  name: string
  description: string
  // ISO 8601 duration, e.g. PT20M for a 20-minute procedure.
  totalTime?: string
  steps: BlogHowToStep[]
}

export interface BlogPost {
  slug: string
  title: string
  description: string
  date: string
  updated?: string
  author: string
  category: string
  tags: string[]
  image?: string
  readingTime: string
  faqs?: BlogFaq[]
  howTo?: BlogHowTo
  content: string
}

export interface BlogPostMetadata {
  slug: string
  title: string
  description: string
  date: string
  updated?: string
  author: string
  category: string
  tags: string[]
  image?: string
  readingTime: string
  faqs?: BlogFaq[]
  howTo?: BlogHowTo
}

/**
 * Get all blog posts with full content
 */
export function getAllPosts(): BlogPost[] {
  return [...BLOG_POSTS].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
}

/**
 * Get metadata for all blog posts (without content)
 */
export function getAllPostsMetadata(): BlogPostMetadata[] {
  const posts = getAllPosts()
  return posts.map(
    ({
      slug,
      title,
      description,
      date,
      updated,
      author,
      category,
      tags,
      image,
      readingTime,
      faqs,
      howTo,
    }) => ({
      slug,
      title,
      description,
      date,
      author,
      category,
      tags,
      image,
      readingTime,
      ...(updated ? { updated } : {}),
      ...(faqs ? { faqs } : {}),
      ...(howTo ? { howTo } : {}),
    })
  )
}

/**
 * Get a single blog post by slug
 */
export function getPostBySlug(slug: string): BlogPost | null {
  return BLOG_POSTS.find((post) => post.slug === slug) ?? null
}

/**
 * Get all unique categories from blog posts
 */
export function getAllCategories(): string[] {
  const posts = getAllPosts()
  const categories = new Set(posts.map((post) => post.category))
  return Array.from(categories).sort()
}

/**
 * Get all unique tags from blog posts
 */
export function getAllTags(): string[] {
  const posts = getAllPosts()
  const tags = new Set(posts.flatMap((post) => post.tags))
  return Array.from(tags).sort()
}

/**
 * Resolve a slugified URL param to the canonical label in an arbitrary
 * taxonomy (categories, tags, etc.). Returns undefined when no match is found.
 *
 * Both the category and tag listing pages share the same lookup pattern:
 *   const original = resolveTaxonomyLabel(slug, getAllCategories)
 */
export function resolveTaxonomyLabel(slug: string, getAll: () => string[]): string | undefined {
  const decoded = decodeURIComponent(slug)
  return getAll().find((label) => slugify(label) === slugify(decoded))
}

/**
 * Get posts by category
 */
export function getPostsByCategory(category: string): BlogPostMetadata[] {
  const allPosts = getAllPostsMetadata()
  return allPosts.filter((post) => post.category === category)
}

/**
 * Get posts by tag
 */
export function getPostsByTag(tag: string): BlogPostMetadata[] {
  const allPosts = getAllPostsMetadata()
  return allPosts.filter((post) => post.tags.includes(tag))
}

/**
 * Get related posts based on tags and category
 */
export function getRelatedPosts(currentSlug: string, limit = 3): BlogPostMetadata[] {
  const currentPost = getPostBySlug(currentSlug)
  if (!currentPost) return []

  const allPosts = getAllPostsMetadata().filter((post) => post.slug !== currentSlug)

  // Score posts by relevance
  const scoredPosts = allPosts.map((post) => {
    let score = 0

    // Same category gets high score
    if (post.category === currentPost.category) {
      score += 10
    }

    // Shared tags increase score
    const sharedTags = post.tags.filter((tag) => currentPost.tags.includes(tag))
    score += sharedTags.length * 3

    return { post, score }
  })

  // Sort by score and return top N
  return scoredPosts
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((item) => item.post)
}
