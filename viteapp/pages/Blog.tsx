import { getAllPostsMetadata, getAllCategories } from '@/lib/blog'
import { BlogPageContent } from '../components/BlogPageContent'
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
      <BlogPageContent posts={posts} categories={categories} />
    </>
  )
}
