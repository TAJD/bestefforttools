import { getPostBySlug } from '@/lib/blog'

export function BlogPost({ params }: { params: Record<string, string> }) {
  const post = getPostBySlug(params.slug)
  if (!post) {
    return (
      <main>
        <h1>Not found</h1>
      </main>
    )
  }

  return (
    <main>
      <h1>{post.title}</h1>
      <p>{post.description}</p>
    </main>
  )
}
