import { getPostsByCategory, resolveTaxonomyLabel, getAllCategories } from '@/lib/blog'
import { Link } from '@/components/Link'
import { breadcrumbStructuredData } from '@/lib/structuredData'
import config from '@/config'

export function BlogCategory({ params }: { params: Record<string, string> }) {
  const category = resolveTaxonomyLabel(params.category, getAllCategories) ?? params.category
  const posts = getPostsByCategory(category)
  const breadcrumbData = breadcrumbStructuredData([
    { name: 'Home', url: config.appUrl },
    { name: 'Blog', url: `${config.appUrl}/blog` },
    { name: category, url: `${config.appUrl}/blog/category/${params.category}` },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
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
    </>
  )
}
