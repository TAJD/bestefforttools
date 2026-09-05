import { getPostBySlug } from '@/lib/blog'
import { slugify } from '@/lib/slugify'
import { getMDXPostComponent } from '../mdxPosts'
import { Link } from '@/components/Link'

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
      <ul>
        {post.tags.map((tag) => (
          <li key={tag}>
            <Link href={`/blog/tag/${slugify(tag)}`}>{tag}</Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
