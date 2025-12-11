import { Metadata } from 'next'
import { getAllPostsMetadata, getAllCategories } from '@/lib/blog'
import { BlogPageContent } from '@/components/BlogPageContent'
import config from '@/config'

const PAGE_URL = `${config.appUrl}/blog`
const OG_IMAGE = `${config.appUrl}/dumbell.png`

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
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: 'Iron Volume Fitness Blog',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Fitness Blog - Training Guides & Workout Tips',
    description:
      'Expert fitness guides, HYROX training tips, CrossFit WOD strategies, and workout programming advice.',
    images: [OG_IMAGE],
  },
}

export default function BlogPage() {
  const posts = getAllPostsMetadata()
  const categories = getAllCategories()

  return <BlogPageContent posts={posts} categories={categories} />
}
