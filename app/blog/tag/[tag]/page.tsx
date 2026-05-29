import { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { getPostsByTag, getAllTags } from '@/lib/blog'
import { Calendar, Clock, Tag, ArrowLeft } from 'lucide-react'

interface TagPageProps {
  params: Promise<{
    tag: string
  }>
}

export async function generateStaticParams() {
  const tags = getAllTags()
  return tags.map((tag) => ({
    tag: tag.toLowerCase(),
  }))
}

export async function generateMetadata({ params }: TagPageProps): Promise<Metadata> {
  const { tag } = await params
  const decodedTag = decodeURIComponent(tag)

  return {
    title: `${decodedTag} Posts | Iron Volume Blog`,
    description: `All blog posts tagged with ${decodedTag}. Expert fitness guides and training tips.`,
  }
}

export default async function TagPage({ params }: TagPageProps) {
  const { tag } = await params
  const decodedTag = decodeURIComponent(tag)

  // Find the original tag case from all tags
  const allTags = getAllTags()
  const originalTag = allTags.find((t) => t.toLowerCase() === decodedTag.toLowerCase())

  if (!originalTag) {
    notFound()
  }

  const posts = getPostsByTag(originalTag)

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
          <Tag className="h-8 w-8 text-fg-muted dark:text-fg-muted" aria-hidden="true" />
          <h1 className="text-5xl font-bold tracking-tight text-fg dark:text-bone">
            {originalTag}
          </h1>
        </div>
        <p className="text-xl text-fg-muted dark:text-fg-muted">
          {posts.length} {posts.length === 1 ? 'post' : 'posts'} tagged with &quot;{originalTag}
          &quot;
        </p>
      </div>

      {/* Blog Posts Grid */}
      {posts.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-lg text-fg-muted dark:text-fg-muted">No posts found with this tag.</p>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="overflow-hidden rounded-none border border-ink bg-bone shadow-brutal transition-shadow hover:shadow-brutal dark:border-bone dark:bg-ink-2"
            >
              {post.image && (
                <div className="aspect-video bg-surface-2 dark:bg-ink-2">
                  <Image
                    src={post.image}
                    alt={post.title}
                    width={800}
                    height={450}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}

              <div className="p-6">
                {/* Category Badge */}
                <div className="mb-3">
                  <Link
                    href={`/blog/category/${post.category.toLowerCase()}`}
                    className="inline-block rounded-none bg-lime px-3 py-1 text-xs font-semibold text-lime transition-colors hover:bg-lime dark:bg-lime/30 dark:text-lime dark:hover:bg-lime/50"
                  >
                    {post.category}
                  </Link>
                </div>

                {/* Title */}
                <h2 className="mb-3 text-2xl font-bold text-fg transition-colors hover:text-lime dark:text-bone dark:hover:text-lime">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                {/* Description */}
                <p className="mb-4 line-clamp-3 text-fg-muted dark:text-fg-muted">
                  {post.description}
                </p>

                {/* Meta Info */}
                <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-fg-muted dark:text-fg-muted">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" aria-hidden="true" />
                    <time dateTime={post.date}>
                      {new Date(post.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </time>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" aria-hidden="true" />
                    <span>{post.readingTime}</span>
                  </div>
                </div>

                {/* Tags */}
                {post.tags.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {post.tags.slice(0, 3).map((postTag) => (
                      <Link
                        key={postTag}
                        href={`/blog/tag/${postTag.toLowerCase()}`}
                        className={`flex items-center gap-1 text-xs transition-colors hover:text-lime dark:hover:text-lime ${
                          postTag === originalTag
                            ? 'font-semibold text-lime dark:text-lime'
                            : 'text-fg-muted dark:text-fg-muted'
                        }`}
                      >
                        <Tag className="h-3 w-3" aria-hidden="true" />
                        {postTag}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Read More Link */}
                <Link
                  href={`/blog/${post.slug}`}
                  className="inline-flex items-center font-medium text-lime hover:underline dark:text-lime"
                >
                  Read more →
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
