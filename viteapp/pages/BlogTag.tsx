import { getPostsByTag, resolveTaxonomyLabel, getAllTags } from '@/lib/blog'
import { Link } from '@/components/Link'
import { breadcrumbStructuredData } from '@/lib/structuredData'
import config from '@/config'

export function BlogTag({ params }: { params: Record<string, string> }) {
  const tag = resolveTaxonomyLabel(params.tag, getAllTags) ?? params.tag
  const posts = getPostsByTag(tag)
  const breadcrumbData = breadcrumbStructuredData([
    { name: 'Home', url: config.appUrl },
    { name: 'Blog', url: `${config.appUrl}/blog` },
    { name: tag, url: `${config.appUrl}/blog/tag/${params.tag}` },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      <main>
        <h1>Tag: {tag}</h1>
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
