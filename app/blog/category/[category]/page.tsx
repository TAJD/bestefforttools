// cofferdam-ignore-file: Refactor.DuplicateBlock: Next.js page routes for category and tag share required boilerplate (generateStaticParams, generateMetadata, default export); structural similarity is intentional and unavoidable
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { FolderOpen } from 'lucide-react'
import { getPostsByCategory, getAllCategories, resolveTaxonomyLabel } from '@/lib/blog'
import { BlogTaxonomyPage } from '@/components/BlogTaxonomyPage'

interface CategoryPageProps {
  params: Promise<{ category: string }>
}

export async function generateStaticParams() {
  return getAllCategories().map((category) => ({ category: category.toLowerCase() }))
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category } = await params
  const label = resolveTaxonomyLabel(category, getAllCategories) ?? decodeURIComponent(category)
  return {
    title: `${label} | Iron Volume Blog`,
    description: `All ${label} blog posts. Expert fitness guides and training tips.`,
  }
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
