import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Tag } from 'lucide-react'
import { getPostsByTag, getAllTags, resolveTaxonomyLabel } from '@/lib/blog'
import { slugify } from '@/lib/slugify'
import { BlogTaxonomyPage } from '@/components/BlogTaxonomyPage'
import { getSEOTags } from '@/lib/seo'

interface TagPageProps {
  params: Promise<{ tag: string }>
}

export async function generateStaticParams() {
  const slugs = new Set(getAllTags().map(slugify))
  return Array.from(slugs).map((tag) => ({ tag }))
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { tag } = await params
  const label = resolveTaxonomyLabel(tag, getAllTags) ?? decodeURIComponent(tag)
  return getSEOTags({
    title: `${label} Posts | Iron Volume Blog`,
    description: `All blog posts tagged with ${label}. Expert fitness guides and training tips.`,
    canonicalUrlRelative: `/blog/tag/${tag}`,
  })
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params
  const originalTag = resolveTaxonomyLabel(tag, getAllTags)

  if (!originalTag) notFound()

  const posts = getPostsByTag(originalTag)

  return (
    <BlogTaxonomyPage
      icon={<Tag className="h-8 w-8 text-fg-muted dark:text-fg-muted" aria-hidden="true" />}
      title={originalTag}
      subtitle={`${posts.length} ${posts.length === 1 ? 'post' : 'posts'} tagged with "${originalTag}"`}
      emptyText="No posts found with this tag."
      posts={posts}
      linkCategory
      activeTag={originalTag}
    />
  )
}
