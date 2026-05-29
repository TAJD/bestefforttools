import { ImageResponse } from 'next/og'
import { renderOgCard, OG_SIZE, OG_CONTENT_TYPE, INK, IRON, LIME } from '@/lib/ogCard'

export const alt = 'Iron Volume — Field Notes'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function BlogIndexOG() {
  return new ImageResponse(
    renderOgCard({
      bottomLeft: 'ironvolume.com/blog',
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
            BLOG
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 220,
              fontWeight: 900,
              lineHeight: 0.9,
              letterSpacing: -4,
              textTransform: 'uppercase',
            }}
          >
            FIELD NOTES.
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 32,
              maxWidth: 900,
              lineHeight: 1.2,
              color: IRON,
            }}
          >
            Training guides, programming principles, and the odd rant.
          </div>
        </div>
      ),
    }),
    size
  )
}
