import { getAllPostsMetadata, getAllCategories } from '@/lib/blog'
import { slugify } from '@/lib/slugify'
import { Link } from '@/components/Link'
import { breadcrumbStructuredData } from '@/lib/structuredData'
import config from '@/config'

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'Blog', url: `${config.appUrl}/blog` },
])

export function Blog() {
  const posts = getAllPostsMetadata()
  const categories = getAllCategories()

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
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
    </>
  )
}
