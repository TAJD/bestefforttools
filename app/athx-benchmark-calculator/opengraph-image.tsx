import { ImageResponse } from 'next/og'
import { renderOgCard, OG_SIZE, OG_CONTENT_TYPE, INK, IRON, LIME } from '@/lib/ogCard'

export const alt = 'ATHX Benchmark Calculator — Iron Volume'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default function AthxOG() {
  return new ImageResponse(
    renderOgCard({
      bottomLeft: 'ironvolume.com/athx-benchmark-calculator',
      bottomRight: 'Free ↗',
      topBarRight: '/ ATHX',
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
            BENCHMARK CALCULATOR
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
            ATHX SCORES.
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
            Strength · Endurance · MetCon X — your three ATHX zone scores.
          </div>
        </div>
      ),
    }),
    size
  )
}
