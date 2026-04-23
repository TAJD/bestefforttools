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
        className="text-primary-600 dark:text-primary-400 mb-8 inline-flex items-center gap-2 hover:underline"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to All Posts
      </Link>

      {/* Header */}
      <div className="mb-12">
        <div className="mb-4 flex items-center gap-2">
          <Tag className="h-8 w-8 text-gray-600 dark:text-gray-400" />
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
            {originalTag}
          </h1>
        </div>
        <p className="text-xl text-gray-600 dark:text-gray-400">
          {posts.length} {posts.length === 1 ? 'post' : 'posts'} tagged with &quot;{originalTag}
          &quot;
        </p>
      </div>

      {/* Blog Posts Grid */}
      {posts.length === 0 ? (
        <div className="py-12 text-center">
          <p className="text-lg text-gray-600 dark:text-gray-400">No posts found with this tag.</p>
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
                    className="text-primary-700 dark:text-primary-300 bg-primary-100 dark:bg-primary-900/30 hover:bg-primary-200 dark:hover:bg-primary-900/50 inline-block rounded-full px-3 py-1 text-xs font-semibold transition-colors"
                  >
                    {post.category}
                  </Link>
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
                    {post.tags.slice(0, 3).map((postTag) => (
                      <Link
                        key={postTag}
                        href={`/blog/tag/${postTag.toLowerCase()}`}
                        className={`hover:text-primary-600 dark:hover:text-primary-400 flex items-center gap-1 text-xs transition-colors ${
                          postTag === originalTag
                            ? 'text-primary-600 dark:text-primary-400 font-semibold'
                            : 'text-gray-600 dark:text-gray-400'
                        }`}
                      >
                        <Tag className="h-3 w-3" />
                        {postTag}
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
