import { Metadata } from 'next'
import Link from 'next/link'
import { getAllPostsMetadata, getAllCategories } from '@/lib/blog'
import { Calendar, Clock, Tag } from 'lucide-react'
import config from '@/config'

const PAGE_URL = `${config.appUrl}/blog`
const OG_IMAGE = `${config.appUrl}/dumbell.png`

export const metadata: Metadata = {
  title: 'Fitness Blog - Training Guides & Workout Tips | Best Effort Tools',
  description:
    'Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice for athletes.',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Fitness Blog - Training Guides & Workout Tips',
    description:
      'Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice.',
    url: PAGE_URL,
    siteName: 'Best Effort Tools',
    type: 'website',
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Best Effort Tools Fitness Blog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fitness Blog - Training Guides & Workout Tips',
    description:
      'Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice.',
    images: [OG_IMAGE],
  },
}

export default function BlogPage() {
  const posts = getAllPostsMetadata()
  const categories = getAllCategories()

  return (
    <div className="container mx-auto max-w-6xl px-4 py-12">
      {/* Header */}
      <div className="mb-12 text-center">
        <h1 className="mb-4 text-5xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
          Fitness Blog
        </h1>
        <p className="mx-auto max-w-2xl text-xl text-gray-600 dark:text-gray-400">
          Expert training guides, workout tips, and fitness strategies to help you reach your goals
        </p>
      </div>

      {/* Categories */}
      {categories.length > 0 && (
        <div className="mb-10">
          <div className="flex flex-wrap justify-center gap-2">
            <Link
              href="/blog"
              className="bg-primary-600 hover:bg-primary-700 rounded-full px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              All Posts
            </Link>
            {categories.map((category) => (
              <Link
                key={category}
                href={`/blog/category/${category.toLowerCase()}`}
                className="rounded-full bg-gray-200 px-4 py-2 text-sm font-medium text-gray-800 transition-colors hover:bg-gray-300 dark:bg-gray-700 dark:text-gray-200 dark:hover:bg-gray-600"
              >
                {category}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Blog Posts Grid */}
      {posts.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400">
            No blog posts yet. Check back soon for fitness tips and training guides!
          </p>
        </div>
      ) : (
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.slug}
              className="overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md transition-shadow hover:shadow-xl dark:border-gray-700 dark:bg-gray-800"
            >
              {post.image && (
                <div className="aspect-video bg-gray-200 dark:bg-gray-700">
                  <img src={post.image} alt={post.title} className="h-full w-full object-cover" />
                </div>
              )}

              <div className="p-6">
                {/* Category Badge */}
                <div className="mb-3">
                  <span className="text-primary-700 dark:text-primary-300 bg-primary-100 dark:bg-primary-900/30 inline-block rounded-full px-3 py-1 text-xs font-semibold">
                    {post.category}
                  </span>
                </div>

                {/* Title */}
                <h2 className="hover:text-primary-600 dark:hover:text-primary-400 mb-3 text-2xl font-bold text-gray-900 transition-colors dark:text-gray-100">
                  <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                </h2>

                {/* Description */}
                <p className="mb-4 line-clamp-3 text-gray-600 dark:text-gray-400">
                  {post.description}
                </p>

                {/* Meta Info */}
                <div className="mb-4 flex flex-wrap items-center gap-4 text-sm text-gray-500 dark:text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    <time dateTime={post.date}>
                      {new Date(post.date).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </time>
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="h-4 w-4" />
                    <span>{post.readingTime}</span>
                  </div>
                </div>

                {/* Tags */}
                {post.tags.length > 0 && (
                  <div className="mb-4 flex flex-wrap gap-2">
                    {post.tags.slice(0, 3).map((tag) => (
                      <Link
                        key={tag}
                        href={`/blog/tag/${tag.toLowerCase()}`}
                        className="hover:text-primary-600 dark:hover:text-primary-400 flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400"
                      >
                        <Tag className="h-3 w-3" />
                        {tag}
                      </Link>
                    ))}
                  </div>
                )}

                {/* Read More Link */}
                <Link
                  href={`/blog/${post.slug}`}
                  className="text-primary-600 dark:text-primary-400 inline-flex items-center font-medium hover:underline"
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
