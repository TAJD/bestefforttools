import { getPostsByCategory, resolveTaxonomyLabel, getAllCategories } from '@/lib/blog'
import { Link } from '@/components/Link'

export function BlogCategory({ params }: { params: Record<string, string> }) {
  const category = resolveTaxonomyLabel(params.category, getAllCategories) ?? params.category
  const posts = getPostsByCategory(category)

  return (
    <main>
      <h1>Category: {category}</h1>
      <ul>
        {posts.map((post) => (
          <li key={post.slug}>
            <Link href={`/blog/${post.slug}`}>{post.title}</Link>
          </li>
        ))}
      </ul>
    </main>
  )
}
