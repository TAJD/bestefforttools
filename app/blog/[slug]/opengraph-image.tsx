import { ImageResponse } from 'next/og'
import { getPostBySlug } from '@/lib/blog'

export const alt = 'Iron Volume blog post'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const INK = '#0A0A0A'
const BONE = '#F5F2EC'
const LIME = '#D4FF00'
const IRON = '#6B7278'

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
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        background: BONE,
        color: INK,
        fontFamily: 'sans-serif',
        padding: 64,
        position: 'relative',
      }}
    >
      {/* Top bar */}
      <div
        style={{
          position: 'absolute',
          top: 48,
          left: 64,
          right: 64,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 18,
          letterSpacing: 4,
          textTransform: 'uppercase',
          fontWeight: 700,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ width: 8, height: 28, background: INK, display: 'flex' }} />
          <div style={{ display: 'flex', gap: 0 }}>
            <span>IRON</span>
            <span style={{ color: IRON }}>.</span>
            <span>VOLUME</span>
          </div>
        </div>
        <span style={{ color: IRON }}>/ Field notes</span>
      </div>

      {/* Category chip + title */}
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

      {/* Bottom */}
      <div
        style={{
          position: 'absolute',
          bottom: 48,
          left: 64,
          right: 64,
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: `3px solid ${INK}`,
          paddingTop: 24,
          fontSize: 18,
          letterSpacing: 4,
          textTransform: 'uppercase',
          fontWeight: 700,
        }}
      >
        <span>ironvolume.com</span>
        <span style={{ color: IRON }}>Read ↗</span>
      </div>
    </div>,
    size
  )
}
