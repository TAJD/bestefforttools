import { getPostsByTag, resolveTaxonomyLabel, getAllTags } from '@/lib/blog'

export function BlogTag({ params }: { params: Record<string, string> }) {
  const tag = resolveTaxonomyLabel(params.tag, getAllTags) ?? params.tag
  const posts = getPostsByTag(tag)

  return (
    <main>
      <h1>Tag: {tag}</h1>
      <ul>
        {posts.map((post) => (
          <li key={post.slug}>{post.title}</li>
        ))}
      </ul>
    </main>
  )
}
