import { ImageResponse } from 'next/og'
import { getAllPosts, getPostBySlug } from '@/lib/blog'
import { renderOgCard, OG_SIZE, OG_CONTENT_TYPE, INK, IRON, LIME } from '@/lib/ogCard'

export const alt = 'Iron Volume blog post'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export async function generateStaticParams() {
  return getAllPosts().map((post) => ({ slug: post.slug }))
}

interface Props {
  params: Promise<{ slug: string }>
}

export default async function BlogPostOG({ params }: Props) {
  const { slug } = await params
  const post = getPostBySlug(slug)
  const title = post?.title ?? 'Iron Volume'
  const category = post?.category ?? 'BLOG'
  const readingTime = post?.readingTime ?? ''

  return new ImageResponse(
    renderOgCard({
      children: (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: '100%',
            gap: 32,
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              alignSelf: 'flex-start',
              border: `3px solid ${INK}`,
              background: LIME,
              padding: '8px 20px',
              fontSize: 22,
              letterSpacing: 4,
              textTransform: 'uppercase',
              fontWeight: 800,
            }}
          >
            {category}
          </div>
          <div
            style={{
              fontSize: 84,
              fontWeight: 800,
              lineHeight: 1.05,
              letterSpacing: -1,
              maxWidth: 1060,
            }}
          >
            {title}
          </div>
          {readingTime && (
            <div
              style={{
                fontSize: 24,
                color: IRON,
                textTransform: 'uppercase',
                letterSpacing: 4,
                fontWeight: 700,
              }}
            >
              {readingTime}
            </div>
          )}
        </div>
      ),
    }),
    size
  )
}
