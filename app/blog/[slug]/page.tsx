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
          className="text-primary-600 dark:text-primary-400 mb-8 inline-flex items-center gap-2 hover:underline"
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
              className="text-primary-700 dark:text-primary-300 bg-primary-100 dark:bg-primary-900/30 hover:bg-primary-200 dark:hover:bg-primary-900/50 inline-block rounded-full px-3 py-1 text-sm font-semibold transition-colors"
            >
              {post.category}
            </Link>
          </div>

          {/* Title */}
          <h1 className="mb-6 text-5xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            {post.title}
          </h1>

          {/* Description */}
          <p className="mb-6 text-xl text-gray-600 dark:text-gray-400">{post.description}</p>

          {/* Meta Info */}
          <div className="flex flex-wrap items-center gap-6 border-b border-gray-200 pb-6 text-gray-600 dark:border-gray-700 dark:text-gray-400">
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
          <div className="mb-10 overflow-hidden rounded-lg">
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
        <div className="prose prose-lg mb-10 max-w-none dark:prose-invert">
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
          <div className="mb-10 border-t border-gray-200 pt-6 dark:border-gray-700">
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog/tag/${tag.toLowerCase()}`}
                  className="flex items-center gap-1 rounded-full bg-gray-100 px-3 py-1 text-sm text-gray-700 transition-colors hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700"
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
          <div className="mt-16 border-t border-gray-200 pt-8 dark:border-gray-700">
            <h2 className="mb-6 text-3xl font-bold text-gray-900 dark:text-gray-100">
              Related Articles
            </h2>
            <div className="grid gap-6 md:grid-cols-3">
              {relatedPosts.map((relatedPost) => (
                <Link key={relatedPost.slug} href={`/blog/${relatedPost.slug}`} className="group">
                  <article className="hover:border-primary-500 dark:hover:border-primary-500 rounded-lg border border-gray-200 bg-white p-5 transition-colors dark:border-gray-700 dark:bg-gray-800">
                    <span className="text-primary-600 dark:text-primary-400 mb-2 block text-xs font-semibold">
                      {relatedPost.category}
                    </span>
                    <h3 className="group-hover:text-primary-600 dark:group-hover:text-primary-400 mb-2 text-lg font-semibold text-gray-900 transition-colors dark:text-gray-100">
                      {relatedPost.title}
                    </h3>
                    <p className="line-clamp-2 text-sm text-gray-600 dark:text-gray-400">
                      {relatedPost.description}
                    </p>
                  </article>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* CTA Section */}
        <div className="bg-primary-50 dark:bg-primary-900/20 mt-16 rounded-lg p-8 text-center">
          <h3 className="mb-3 text-2xl font-bold text-gray-900 dark:text-gray-100">
            Ready to Train?
          </h3>
          <p className="mb-6 text-gray-600 dark:text-gray-400">
            Generate your next workout with our free tools
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link
              href="/workout-generator"
              className="bg-primary-600 hover:bg-primary-700 rounded-lg px-6 py-3 font-medium text-white transition-colors"
            >
              Workout Generator
            </Link>
            <Link
              href="/hyrox-workout-generator"
              className="text-primary-600 dark:text-primary-400 border-primary-600 dark:border-primary-400 hover:bg-primary-50 rounded-lg border bg-white px-6 py-3 font-medium transition-colors dark:bg-gray-800 dark:hover:bg-gray-700"
            >
              HYROX Generator
            </Link>
          </div>
        </div>
      </article>
    </>
  )
}
