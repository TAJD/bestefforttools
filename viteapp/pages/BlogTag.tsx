import { Tag } from 'lucide-react'
import { getPostsByTag, resolveTaxonomyLabel, getAllTags } from '@/lib/blog'
import { BlogTaxonomyPage } from '../components/BlogTaxonomyPage'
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
      <BlogTaxonomyPage
        icon={<Tag className="h-8 w-8 text-fg-muted dark:text-fg-muted" aria-hidden="true" />}
        title={tag}
        subtitle={`${posts.length} ${posts.length === 1 ? 'post' : 'posts'} tagged with "${tag}"`}
        emptyText="No posts found with this tag."
        posts={posts}
        linkCategory
        activeTag={tag}
      />
    </>
  )
}
