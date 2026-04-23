import { Metadata } from 'next'
import { notFound } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import { MDXRemote } from 'next-mdx-remote/rsc'
import remarkGfm from 'remark-gfm'
import rehypeSlug from 'rehype-slug'
import rehypeAutolinkHeadings from 'rehype-autolink-headings'
import { getAllPosts, getPostBySlug, getRelatedPosts } from '@/lib/blog'
import { Calendar, Clock, User, ArrowLeft, Tag } from 'lucide-react'
import YouTubeEmbed from '@/components/YouTubeEmbed'
import config from '@/config'

const DEFAULT_OG_IMAGE = `${config.appUrl}/dumbell.png`

interface BlogPostPageProps {
  params: Promise<{
    slug: string
  }>
}

export async function generateStaticParams() {
  const posts = getAllPosts()
  return posts.map((post) => ({
    slug: post.slug,
  }))
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    return {
      title: 'Post Not Found',
    }
  }

  const pageUrl = `${config.appUrl}/blog/${slug}`
  const ogImage = post.image || DEFAULT_OG_IMAGE

  return {
    title: `${post.title} | Iron Volume Blog`,
    description: post.description,
    alternates: {
      canonical: pageUrl,
    },
    openGraph: {
      title: post.title,
      description: post.description,
      url: pageUrl,
      siteName: 'Iron Volume',
      type: 'article',
      publishedTime: post.date,
      authors: [post.author],
      tags: post.tags,
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: post.title,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title: post.title,
      description: post.description,
      images: [ogImage],
    },
  }
}

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const { slug } = await params
  const post = getPostBySlug(slug)

  if (!post) {
    notFound()
  }

  const relatedPosts = getRelatedPosts(slug)

  // Structured data for SEO
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    image: post.image,
    datePublished: post.date,
    dateModified: post.date,
    author: {
      '@type': 'Organization',
      name: post.author,
      url: 'https://ironvolume.com',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Iron Volume',
      url: 'https://ironvolume.com',
      logo: {
        '@type': 'ImageObject',
        url: 'https://ironvolume.com/logo.png',
      },
    },
    keywords: post.tags.join(', '),
    articleSection: post.category,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `https://ironvolume.com/blog/${slug}`,
    },
  }

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <article className="container mx-auto max-w-4xl px-4 py-12">
        {/* Back Button */}
        <Link
          href="/blog"
          className="mb-8 inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-fg no-underline hover:text-lime"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Blog
        </Link>

        {/* Article Header */}
        <header className="mb-8">
          {/* Category Badge */}
          <div className="mb-4">
            <Link
              href={`/blog/category/${post.category.toLowerCase()}`}
              className="inline-block border-2 border-ink bg-lime px-3 py-1 font-mono text-xs font-bold uppercase tracking-widest text-ink no-underline transition-colors hover:bg-ink hover:text-bone dark:border-bone"
            >
              {post.category}
            </Link>
          </div>

          {/* Title */}
          <h1 className="mb-6 font-display text-fg">{post.title}</h1>

          {/* Description */}
          <p className="mb-6 text-xl text-fg-muted">{post.description}</p>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-6 border-b-2 border-ink pb-6 font-mono text-xs uppercase tracking-widest text-fg-muted dark:border-bone">
            <div className="flex items-center gap-2">
              <User className="h-5 w-5" />
              <span>{post.author}</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              <time dateTime={post.date}>
                {new Date(post.date).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </time>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              <span>{post.readingTime}</span>
            </div>
          </div>
        </header>

        {/* Featured Image */}
        {post.image && (
          <div className="mb-10 overflow-hidden border-2 border-ink dark:border-bone">
            <Image
              src={post.image}
              alt={post.title}
              width={1200}
              height={630}
              className="h-auto w-full"
              priority
            />
          </div>
        )}

        {/* Article Content */}
        <div className="prose prose-lg mb-10 max-w-none dark:prose-invert prose-headings:font-display prose-headings:tracking-wide prose-a:text-lime prose-a:no-underline hover:prose-a:underline">
          <MDXRemote
            source={post.content}
            options={{
              mdxOptions: {
                remarkPlugins: [remarkGfm],
                rehypePlugins: [rehypeSlug, rehypeAutolinkHeadings],
              },
            }}
            components={{
              YouTubeEmbed,
            }}
          />
        </div>

        {/* Tags */}
        {post.tags.length > 0 && (
          <div className="mb-10 border-t-2 border-ink pt-6 dark:border-bone">
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog/tag/${tag.toLowerCase()}`}
                  className="flex items-center gap-1 border-2 border-ink px-3 py-1 font-mono text-xs uppercase tracking-widest text-fg no-underline transition-colors hover:bg-ink hover:text-bone dark:border-bone dark:hover:bg-lime dark:hover:text-ink"
                >
                  <Tag className="h-3 w-3" />
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Related Posts */}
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

        {/* CTA Section */}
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
