import { getAllPosts } from '@/lib/blog'

import Link from 'next/link'
import { Card } from '../../components/ui/card'
import { PageTitle } from '../../components/ui/page-title'
import { Button } from '../../components/ui/button'

export default async function BlogPage() {
  const posts = await getAllPosts()

  if (posts.length === 0) {
    return <div>No posts found.</div>
  }

  const [heroPost, ...otherPosts] = posts

  return (
    <div className="blog-container mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-2xl">
      <Card className="p-6">
        <PageTitle title={heroPost.title} />
        <p className="text-sm text-gray-500">
          {new Date(heroPost.date || '1970-01-01').toLocaleDateString('en-GB')}
        </p>
        {heroPost.summary && <p className="text-base italic">{heroPost.summary}</p>}
        <Button asChild className="mt-4">
          <Link href={`/blog/${heroPost.slug}`} className="text-white">
            Read More
          </Link>
        </Button>
      </Card>
      {otherPosts.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {otherPosts.map((post) => (
            <Card key={post.slug} className="p-4">
              <h2 className="text-lg font-bold">{post.title}</h2>
              <p className="text-sm text-gray-500">
                {new Date(post.date || '1970-01-01').toLocaleDateString('en-GB')}
              </p>
              {post.summary && <p className="text-base italic">{post.summary}</p>}
              <Button asChild className="mt-4">
                <Link href={`/blog/${post.slug}`} className="text-white">
                  Read More
                </Link>
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
