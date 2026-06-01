import { Metadata } from 'next'
import { getAllPostsMetadata, getAllCategories } from '@/lib/blog'
import { BlogPageContent } from '@/components/BlogPageContent'
import { breadcrumbStructuredData } from '@/lib/structuredData'
import config from '@/config'

const PAGE_URL = `${config.appUrl}/blog`

export const metadata: Metadata = {
  title: 'Fitness Blog - Training Guides & Workout Tips | Iron Volume',
  description:
    'Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice for athletes.',
  alternates: {
    canonical: PAGE_URL,
  },
  openGraph: {
    title: 'Fitness Blog - Training Guides & Workout Tips',
    description:
      'Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice.',
    url: PAGE_URL,
    siteName: 'Iron Volume',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fitness Blog - Training Guides & Workout Tips',
    description:
      'Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice.',
  },
}

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'Blog', url: PAGE_URL },
])

export default function BlogPage() {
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
