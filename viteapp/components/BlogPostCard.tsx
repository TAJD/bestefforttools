import { Calendar, Clock, Tag } from 'lucide-react'
import type { BlogPostMetadata } from '@/lib/blog'
import { slugify } from '@/lib/slugify'
import { Link } from '@/components/Link'
import { resolveBlogThumbnailSrc } from '../lib/resolveBlogImageSrc'

interface BlogPostCardProps {
  post: BlogPostMetadata
  linkCategory?: boolean
  activeTag?: string
}

export function BlogPostCard({ post, linkCategory, activeTag }: BlogPostCardProps) {
  return (
    <article className="overflow-hidden rounded-none border border-ink bg-bone shadow-brutal transition-shadow hover:shadow-brutal dark:border-bone dark:bg-ink-2">
      {post.image && (
        <div className="aspect-video bg-surface-2 dark:bg-ink-2">
          <img
            src={resolveBlogThumbnailSrc(post.image)}
            alt=""
            width={480}
            height={270}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
        </div>
      )}

      <div className="p-6">
        <div className="mb-3">
          {linkCategory ? (
            <Link
              href={`/blog/category/${slugify(post.category)}`}
              className="inline-flex min-h-11 items-center rounded-none bg-lime px-3 py-1 text-xs font-semibold text-ink transition-colors hover:bg-lime dark:bg-lime-dim dark:text-lime dark:hover:bg-lime-dim-2"
            >
              {post.category}
            </Link>
          ) : (
            <span className="inline-block rounded-none bg-lime px-3 py-1 text-xs font-semibold text-ink dark:bg-lime-dim dark:text-lime">
              {post.category}
            </span>
          )}
        </div>

        <h2 className="mb-3 text-2xl font-bold text-fg transition-colors hover:text-brand dark:text-bone">
          <Link href={`/blog/${post.slug}`}>{post.title}</Link>
        </h2>

        <p className="mb-4 line-clamp-3 text-fg-muted dark:text-fg-muted">{post.description}</p>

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

        {post.tags.length > 0 && (
          <div className="mb-4 flex flex-wrap gap-2">
            {post.tags.slice(0, 3).map((postTag) => (
              <Link
                key={postTag}
                href={`/blog/tag/${slugify(postTag)}`}
                className={`flex min-h-11 items-center gap-1 px-1 py-1 text-xs transition-colors hover:text-brand ${
                  postTag === activeTag
                    ? 'font-semibold text-brand'
                    : 'text-fg-muted dark:text-fg-muted'
                }`}
              >
                <Tag className="h-3 w-3" aria-hidden="true" />
                {postTag}
              </Link>
            ))}
          </div>
        )}

        <Link
          href={`/blog/${post.slug}`}
          className="inline-flex items-center font-medium text-brand hover:underline"
        >
          Read more →
        </Link>
      </div>
    </article>
  )
}
