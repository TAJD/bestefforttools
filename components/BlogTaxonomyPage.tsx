import Link from 'next/link'
import type { ReactNode } from 'react'
import { ArrowLeft } from 'lucide-react'
import type { BlogPostMetadata } from '@/lib/blog'
import { BlogPostCard } from '@/components/BlogPostCard'

interface BlogTaxonomyPageProps {
  /** Icon shown to the left of the page title */
  icon: ReactNode
  /** The canonical taxonomy label (e.g. "HYROX" or "programming") */
  title: string
  /** Line below the title (e.g. "4 posts in this category") */
  subtitle: string
  /** Message shown when the posts array is empty */
  emptyText: string
  posts: BlogPostMetadata[]
  /** Pass to make each post's category badge a link to its category page */
  linkCategory?: boolean
  /** Pass to highlight this tag in each post's tag list */
  activeTag?: string
}

export function BlogTaxonomyPage({
  icon,
  title,
  subtitle,
  emptyText,
  posts,
  linkCategory,
  activeTag,
}: BlogTaxonomyPageProps) {
  return (
    <div className="container mx-auto max-w-6xl px-4 py-12">
      {/* Back Button */}
      <Link
        href="/blog"
        className="mb-8 inline-flex items-center gap-2 text-lime hover:underline dark:text-lime"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to All Posts
      </Link>

      {/* Header */}
      <div className="mb-12">
        <div className="mb-4 flex items-center gap-2">
          {icon}
          <h1 className="text-5xl font-bold tracking-tight text-fg dark:text-bone">{title}</h1>
        </div>
        <p className="text-xl text-fg-muted dark:text-fg-muted">{subtitle}</p>
      </div>

      {/* Blog Posts Grid */}
      {posts.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-lg text-fg-muted dark:text-fg-muted">{emptyText}</p>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <BlogPostCard
              key={post.slug}
              post={post}
              linkCategory={linkCategory}
              activeTag={activeTag}
            />
          ))}
        </div>
      )}
    </div>
  )
}
