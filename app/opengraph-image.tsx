import { ImageResponse } from 'next/og'
import { renderOgCard, OG_SIZE, OG_CONTENT_TYPE, INK, BONE, LIME } from '@/lib/ogCard'

export const alt =
  'Iron Volume — free workout generator for CrossFit, HYROX, and functional fitness'
export const size = OG_SIZE
export const contentType = OG_CONTENT_TYPE

export default async function OpenGraphImage() {
  return new ImageResponse(
    renderOgCard({
      background: INK,
      color: BONE,
      barColor: LIME,
      dotColor: LIME,
      topBarRight: 'v4 · 2026',
      bottomBorderWidth: 2,
      bottomBorderColor: BONE,
      bottomRight: '100+ exercises · 5 formats · ∞ workouts',
      overlay: (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.08,
            backgroundImage: `repeating-linear-gradient(45deg, ${BONE} 0 1px, transparent 1px 16px)`,
          }}
        />
      ),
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
              fontSize: 18,
              letterSpacing: 4,
              color: LIME,
              textTransform: 'uppercase',
              fontWeight: 700,
            }}
          >
            / Free workout generator
          </div>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              fontSize: 128,
              fontWeight: 900,
              lineHeight: 0.92,
              letterSpacing: -2,
              textTransform: 'uppercase',
            }}
          >
            <span>Program</span>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 16 }}>
              <span>the</span>
              <span style={{ background: LIME, color: INK, padding: '0 16px' }}>work</span>
              <span>.</span>
            </div>
          </div>
          <div style={{ fontSize: 28, color: BONE, opacity: 0.8, maxWidth: 900 }}>
            Randomised WODs · HYROX prep · Deck of cards · EMOM · 21-15-9
          </div>
        </div>
      ),
    }),
    size
  )
}
