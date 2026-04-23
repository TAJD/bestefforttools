'use client'

import Image from 'next/image'
import Link from 'next/link'
import { Calendar, Clock, Tag } from 'lucide-react'
import {
  FadeInUp,
  StaggerContainerView,
  StaggerItem,
  HoverLift,
  PageTransition,
} from '@/components/animations'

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
      <div className="container mx-auto max-w-6xl px-4 py-12">
        <FadeInUp>
          <div className="mb-12 text-center">
            <h1 className="mb-4 text-5xl font-bold tracking-tight text-gray-900 dark:text-gray-100">
              Fitness Blog
            </h1>
            <p className="mx-auto max-w-2xl text-xl text-gray-600 dark:text-gray-400">
              Expert training guides, workout tips, and fitness strategies to help you reach your
              goals
            </p>
          </div>
        </FadeInUp>

        {categories.length > 0 && (
          <FadeInUp delay={0.15}>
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
          </FadeInUp>
        )}

        {posts.length === 0 ? (
          <FadeInUp delay={0.2}>
            <div className="py-12 text-center">
              <p className="text-lg text-gray-600 dark:text-gray-400">
                No blog posts yet. Check back soon for fitness tips and training guides!
              </p>
            </div>
          </FadeInUp>
        ) : (
          <StaggerContainerView
            staggerDelay={0.1}
            className="grid gap-8 md:grid-cols-2 lg:grid-cols-3"
          >
            {posts.map((post) => (
              <StaggerItem key={post.slug}>
                <HoverLift scale={1.02} y={-8}>
                  <article className="h-full overflow-hidden rounded-lg border border-gray-200 bg-white shadow-md transition-shadow hover:shadow-xl dark:border-gray-700 dark:bg-gray-800">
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
                      <div className="mb-3">
                        <span className="text-primary-700 dark:text-primary-300 bg-primary-100 dark:bg-primary-900/30 inline-block rounded-full px-3 py-1 text-xs font-semibold">
                          {post.category}
                        </span>
                      </div>

                      <h2 className="hover:text-primary-600 dark:hover:text-primary-400 mb-3 text-2xl font-bold text-gray-900 transition-colors dark:text-gray-100">
                        <Link href={`/blog/${post.slug}`}>{post.title}</Link>
                      </h2>

                      <p className="mb-4 line-clamp-3 text-gray-600 dark:text-gray-400">
                        {post.description}
                      </p>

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

                      <Link
                        href={`/blog/${post.slug}`}
                        className="text-primary-600 dark:text-primary-400 inline-flex items-center font-medium hover:underline"
                      >
                        Read more →
                      </Link>
                    </div>
                  </article>
                </HoverLift>
              </StaggerItem>
            ))}
          </StaggerContainerView>
        )}
      </div>
    </PageTransition>
  )
}
