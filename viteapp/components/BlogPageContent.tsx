import { Calendar, Clock, Tag, ArrowUpRight } from 'lucide-react'
import {
  FadeInUp,
  StaggerContainerView,
  StaggerItem,
  PageTransition,
} from '@/components/animations'
import { slugify } from '@/lib/slugify'
import { Link } from '@/components/Link'
import { resolveBlogThumbnailSrc } from '../lib/resolveBlogImageSrc'

interface PostMetadata {
  slug: string
  title: string
  description: string
  date: string
  readingTime: string
  category: string
  tags: string[]
  image?: string
}

interface BlogPageContentProps {
  posts: PostMetadata[]
  categories: string[]
}

export function BlogPageContent({ posts, categories }: BlogPageContentProps) {
  return (
    <PageTransition>
      <section className="border-b-2 border-ink bg-bone dark:border-bone dark:bg-ink">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <FadeInUp>
            <div className="mb-4 inline-flex items-center gap-2 border-2 border-ink bg-lime px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-widest text-ink">
              / Field notes
            </div>
            <h1 className="heading-hero mb-4 font-display text-ink dark:text-bone">Blog</h1>
            <p className="max-w-2xl text-lg text-fg-muted">
              Training guides, programming principles, and the odd rant.
            </p>
          </FadeInUp>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        {categories.length > 0 && (
          <FadeInUp delay={0.15}>
            <div className="mb-10 flex flex-wrap gap-2">
              <Link
                href="/blog"
                className="inline-flex min-h-11 items-center border-2 border-ink bg-ink px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-bone no-underline dark:border-bone dark:bg-lime dark:text-ink"
              >
                All Posts
              </Link>
              {categories.map((category) => (
                <Link
                  key={category}
                  href={`/blog/category/${slugify(category)}`}
                  className="inline-flex min-h-11 items-center border-2 border-ink bg-transparent px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-ink no-underline transition-colors hover:bg-ink hover:text-bone dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
                >
                  {category}
                </Link>
              ))}
            </div>
          </FadeInUp>
        )}

        {posts.length === 0 ? (
          <FadeInUp delay={0.2}>
            <div className="border-2 border-ink p-12 text-center dark:border-bone">
              <p className="text-lg text-fg-muted">No posts yet. Check back soon.</p>
            </div>
          </FadeInUp>
        ) : (
          <StaggerContainerView
            staggerDelay={0.08}
            className="grid gap-0 border-2 border-ink dark:border-bone md:grid-cols-2 lg:grid-cols-3"
          >
            {posts.map((post, idx) => (
              <StaggerItem key={post.slug}>
                <article
                  className={`group relative h-full bg-bone transition-colors hover:bg-ink hover:text-bone dark:bg-ink dark:hover:bg-lime dark:hover:text-ink ${
                    (idx + 1) % 3 !== 0 ? 'lg:border-r-2 lg:border-ink lg:dark:border-bone' : ''
                  } ${
                    idx % 2 === 0
                      ? 'md:border-r-2 md:border-ink md:dark:border-bone lg:border-r-2'
                      : ''
                  } ${idx < posts.length - 1 ? 'border-b-2 border-ink dark:border-bone' : ''}`}
                >
                  {post.image && (
                    <div className="aspect-video border-b-2 border-ink dark:border-bone">
                      <img
                        src={resolveBlogThumbnailSrc(post.image)}
                        alt=""
                        width={480}
                        height={270}
                        loading={idx < 3 ? 'eager' : 'lazy'}
                        fetchPriority={idx === 0 ? 'high' : undefined}
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </div>
                  )}

                  <Link
                    href={`/blog/${post.slug}`}
                    className="block p-6 text-inherit no-underline hover:text-inherit"
                  >
                    <div className="mb-3 flex items-center justify-between">
                      <span className="border-2 border-current px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest">
                        {post.category}
                      </span>
                      <ArrowUpRight
                        className="h-5 w-5 shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1"
                        aria-hidden="true"
                      />
                    </div>

                    <h2 className="mb-3 font-sans text-xl font-bold leading-tight tracking-tight">
                      {post.title}
                    </h2>

                    <p className="mb-4 line-clamp-3 text-sm opacity-80">{post.description}</p>

                    <div className="border-current/20 flex flex-wrap items-center gap-4 border-t pt-4 font-mono text-[11px] uppercase tracking-widest opacity-70">
                      <div className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" aria-hidden="true" />
                        <time dateTime={post.date}>
                          {new Date(post.date).toLocaleDateString('en-US', {
                            year: 'numeric',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </time>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        <span>{post.readingTime}</span>
                      </div>
                    </div>
                  </Link>

                  {post.tags.length > 0 && (
                    <div className="border-current/20 flex flex-wrap gap-2 border-t px-6 pb-4 pt-2">
                      {post.tags.slice(0, 3).map((tag) => (
                        <Link
                          key={tag}
                          href={`/blog/tag/${slugify(tag)}`}
                          className={
                            'flex min-h-11 items-center gap-1 px-2 py-2 font-mono text-[10px]' +
                            ' uppercase tracking-widest text-inherit no-underline' +
                            ' opacity-60 hover:text-inherit hover:opacity-100'
                          }
                        >
                          <Tag className="h-3 w-3" aria-hidden="true" />
                          {tag}
                        </Link>
                      ))}
                    </div>
                  )}
                </article>
              </StaggerItem>
            ))}
          </StaggerContainerView>
        )}
      </div>
    </PageTransition>
  )
}
