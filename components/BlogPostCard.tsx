import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Clock, Tag } from 'lucide-react'
import type { BlogPostMetadata } from '@/lib/blog'

interface BlogPostCardProps {
  post: BlogPostMetadata
  /** When set, make the category badge a link to its category page */
  linkCategory?: boolean
  /** When set, this tag is highlighted in the tag list */
  activeTag?: string
}

export function BlogPostCard({ post, linkCategory, activeTag }: BlogPostCardProps) {
  return (
    <article className="overflow-hidden rounded-none border border-ink bg-bone shadow-brutal transition-shadow hover:shadow-brutal dark:border-bone dark:bg-ink-2">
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
          {linkCategory ? (
            <Link
              href={`/blog/category/${post.category.toLowerCase()}`}
              className="inline-block rounded-none bg-lime px-3 py-1 text-xs font-semibold text-lime transition-colors hover:bg-lime dark:bg-lime/30 dark:text-lime dark:hover:bg-lime/50"
            >
              {post.category}
            </Link>
          ) : (
            <span className="inline-block rounded-none bg-lime px-3 py-1 text-xs font-semibold text-lime dark:bg-lime/30 dark:text-lime">
              {post.category}
            </span>
          )}
        </div>

        {/* Title */}
        <h2 className="mb-3 text-2xl font-bold text-fg transition-colors hover:text-lime dark:text-bone dark:hover:text-lime">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h2>

        {/* Description */}
        <p className="mb-4 line-clamp-3 text-fg-muted dark:text-fg-muted">{post.description}</p>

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
                  postTag === activeTag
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
  )
}
