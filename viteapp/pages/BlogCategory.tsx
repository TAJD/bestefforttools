import { FolderOpen } from 'lucide-react'
import { getPostsByCategory, resolveTaxonomyLabel, getAllCategories } from '@/lib/blog'
import { BlogTaxonomyPage } from '../components/BlogTaxonomyPage'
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
      <BlogTaxonomyPage
        icon={
          <FolderOpen className="h-8 w-8 text-fg-muted dark:text-fg-muted" aria-hidden="true" />
        }
        title={category}
        subtitle={`${posts.length} ${posts.length === 1 ? 'post' : 'posts'} in this category`}
        emptyText="No posts found in this category."
        posts={posts}
      />
    </>
  )
}
