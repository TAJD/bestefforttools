import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FolderOpen } from 'lucide-react'
import { getPostsByCategory, getAllCategories, resolveTaxonomyLabel } from '@/lib/blog'
import { slugify } from '@/lib/slugify'
import { BlogTaxonomyPage } from '@/components/BlogTaxonomyPage'
import { getSEOTags } from '@/lib/seo'

interface CategoryPageProps {
  params: Promise<{ category: string }>
}

export async function generateStaticParams() {
  const slugs = new Set(getAllCategories().map(slugify))
  return Array.from(slugs).map((category) => ({ category }))
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params
  const label = resolveTaxonomyLabel(category, getAllCategories) ?? decodeURIComponent(category)
  return getSEOTags({
    title: `${label} | Iron Volume Blog`,
    description: `All ${label} blog posts. Expert fitness guides and training tips.`,
    canonicalUrlRelative: `/blog/category/${category}`,
  })
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category } = await params
  const originalCategory = resolveTaxonomyLabel(category, getAllCategories)

  if (!originalCategory) notFound()

  const posts = getPostsByCategory(originalCategory)

  return (
    <BlogTaxonomyPage
      icon={<FolderOpen className="h-8 w-8 text-fg-muted dark:text-fg-muted" aria-hidden="true" />}
      title={originalCategory}
      subtitle={`${posts.length} ${posts.length === 1 ? 'post' : 'posts'} in this category`}
      emptyText="No posts found in this category."
      posts={posts}
    />
  )
}
