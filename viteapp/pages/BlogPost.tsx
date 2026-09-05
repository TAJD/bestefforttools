import { getPostBySlug } from '@/lib/blog'
import { getMDXPostComponent } from '../mdxPosts'

export function BlogPost({ params }: { params: Record<string, string> }) {
  const post = getPostBySlug(params.slug)
  const Content = getMDXPostComponent(params.slug)
  if (!post || !Content) {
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
      <Content />
    </main>
  )
}
