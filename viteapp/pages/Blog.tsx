import { getAllPostsMetadata, getAllCategories } from '@/lib/blog'
import { slugify } from '@/lib/slugify'
import { Link } from '@/components/Link'

export function Blog() {
  const posts = getAllPostsMetadata()
  const categories = getAllCategories()

  return (
    <main>
      <h1>Iron Volume Blog</h1>
      <nav aria-label="Categories">
        <ul>
          {categories.map((category) => (
            <li key={category}>
              <Link href={`/blog/category/${slugify(category)}`}>{category}</Link>
            </li>
          ))}
        </ul>
      </nav>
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
