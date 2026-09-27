import { getPostBySlug, getRelatedPosts } from '@/lib/blog'
import { slugify } from '@/lib/slugify'
import {
  blogPostingStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
  howToStructuredData,
} from '@/lib/structuredData'
import { Calendar, Clock, User, ArrowLeft, Tag } from 'lucide-react'
import config from '@/config'
import { cn } from '@/lib/utils'
import { getMDXPostComponent } from '../mdxPosts'
import { Link } from '@/components/Link'

export function BlogPost({ params }: { params: Record<string, string> }) {
  const post = getPostBySlug(params.slug)
  const PostContent = getMDXPostComponent(params.slug)
  if (!post || !PostContent) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1>Not found</h1>
      </div>
    )
  }

  const relatedPosts = getRelatedPosts(params.slug)

  const structuredData = blogPostingStructuredData({
    slug: post.slug,
    title: post.title,
    description: post.description,
    date: post.date,
    updated: post.updated,
    author: post.author,
    tags: post.tags,
    category: post.category,
    image: post.image ?? `/blog/${post.slug}/opengraph-image`,
  })

  const breadcrumbData = breadcrumbStructuredData([
    { name: 'Home', url: config.appUrl },
    { name: 'Blog', url: `${config.appUrl}/blog` },
    { name: post.title, url: `${config.appUrl}/blog/${post.slug}` },
  ])

  const faqData = post.faqs && post.faqs.length > 0 ? faqStructuredData(post.faqs) : null
  const howToData =
    post.howTo && post.howTo.steps && post.howTo.steps.length > 0
      ? howToStructuredData(post.howTo)
      : null

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      {faqData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
        />
      )}
      {howToData && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(howToData) }}
        />
      )}

      <article className="container mx-auto max-w-4xl px-4 py-12">
        <Link
          href="/blog"
          className="mb-8 inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-fg no-underline hover:text-brand"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to Blog
        </Link>

        <header className="mb-8">
          <div className="mb-4">
            <Link
              href={`/blog/category/${slugify(post.category)}`}
              className="inline-block border-2 border-ink bg-lime px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-ink no-underline transition-colors hover:bg-ink hover:text-bone dark:border-bone"
            >
              {post.category}
            </Link>
          </div>

          <h1 className="mb-6 font-sans text-3xl font-bold leading-tight tracking-tight text-fg sm:text-4xl md:text-5xl">
            {post.title}
          </h1>

          <p className="mb-6 text-xl text-fg-muted">{post.description}</p>

          <div className="flex flex-wrap items-center gap-6 border-b-2 border-ink pb-6 font-mono text-xs uppercase tracking-widest text-fg-muted dark:border-bone">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5" aria-hidden="true" />
              <span>{post.author}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" aria-hidden="true" />
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </time>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5" aria-hidden="true" />
              <span>{post.readingTime}</span>
            </div>
          </div>
        </header>

        <div
          className={cn(
            'prose prose-lg mb-10 max-w-none dark:prose-invert',
            'prose-headings:scroll-mt-20 prose-headings:font-display prose-headings:tracking-wide',
            'prose-a:text-brand prose-a:no-underline hover:prose-a:underline dark:prose-a:text-lime'
          )}
        >
          <PostContent />
        </div>

        {post.tags.length > 0 && (
          <div className="mb-10 border-t-2 border-ink pt-6 dark:border-bone">
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog/tag/${slugify(tag)}`}
                  className="flex items-center gap-1 border-2 border-ink px-3 py-1 font-mono text-xs uppercase tracking-widest text-fg no-underline transition-colors hover:bg-ink hover:text-bone dark:border-bone dark:hover:bg-lime dark:hover:text-ink"
                >
                  <Tag className="h-3 w-3" aria-hidden="true" />
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        )}

        {relatedPosts.length > 0 && (
          <div className="mt-16 border-t-2 border-ink pt-8 dark:border-bone">
            <div className="mb-6">
              <div className="mb-1 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
                / Related
              </div>
              <h2 className="font-display text-3xl tracking-wide text-fg">Keep reading</h2>
            </div>
            <div className="grid gap-0 border-2 border-ink dark:border-bone md:grid-cols-3">
              {relatedPosts.map((relatedPost, i) => (
                <Link
                  key={relatedPost.slug}
                  href={`/blog/${relatedPost.slug}`}
                  className={`group block bg-bone p-5 no-underline transition-colors hover:bg-ink hover:text-bone dark:bg-ink dark:hover:bg-lime dark:hover:text-ink ${
                    i < relatedPosts.length - 1
                      ? 'md:border-r-2 md:border-ink md:dark:border-bone'
                      : ''
                  }`}
                >
                  <span className="mb-2 block font-mono text-[10px] font-bold uppercase tracking-widest opacity-70">
                    {relatedPost.category}
                  </span>
                  <h3 className="mb-2 font-display text-lg tracking-wide">{relatedPost.title}</h3>
                  <p className="line-clamp-2 text-sm opacity-80">{relatedPost.description}</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-16 border-2 border-ink bg-lime p-8 text-center text-ink dark:border-bone">
          <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest">
            / Ready?
          </div>
          <h3 className="mb-6 font-display text-4xl tracking-wide">Train.</h3>
          <div className="flex flex-wrap justify-center gap-3">
            <Link
              href="/workout-generator"
              className="border-2 border-ink bg-ink px-6 py-3 font-display text-lg tracking-widest text-bone no-underline shadow-brutal transition hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-brutal-lg"
            >
              GENERATE WOD
            </Link>
            <Link
              href="/hyrox-workout-generator"
              className="border-2 border-ink bg-transparent px-6 py-3 font-display text-lg tracking-widest text-ink no-underline transition hover:bg-ink hover:text-bone"
            >
              HYROX
            </Link>
          </div>
        </div>
      </article>
    </>
  )
}
