import { ImageResponse } from 'next/og'
import { renderOgCard, OG_SIZE, OG_CONTENT_TYPE, INK, IRON, LIME } from '@/lib/ogCard'

export const alt = 'HYROX Pacing Calculator — Iron Volume'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function HyroxPacingOG() {
  return new ImageResponse(
    renderOgCard({
      bottomLeft: 'ironvolume.com/hyrox-pacing-calculator',
      bottomRight: 'Free ↗',
      topBarRight: '/ HYROX',
      children: (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            width: '100%',
            gap: 24,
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
              fontSize: 20,
              letterSpacing: 4,
              textTransform: 'uppercase',
              fontWeight: 800,
            }}
          >
            PACING CALCULATOR
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 100,
              fontWeight: 900,
              lineHeight: 1,
              letterSpacing: -2,
              textTransform: 'uppercase',
            }}
          >
            RACE SPLITS.
          </div>
          <div
            style={{
              display: 'flex',
              fontSize: 28,
              maxWidth: 900,
              lineHeight: 1.3,
              color: IRON,
            }}
          >
            8 runs · 8 stations — a full 16-segment pacing plan for your goal time.
          </div>
        </div>
      ),
    }),
    size
  )
}
