import { ImageResponse } from 'next/og'

export const alt =
  'Iron Volume — free workout generator for CrossFit, HYROX, and functional fitness'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const INK = '#0A0A0A'
const BONE = '#F5F2EC'
const LIME = '#D4FF00'
const IRON = '#6B7278'

export default async function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        width: '100%',
        height: '100%',
        background: INK,
        color: BONE,
        fontFamily: 'sans-serif',
        padding: 64,
        position: 'relative',
      }}
    >
      {/* Diagonal hatching backdrop */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.08,
          backgroundImage: `repeating-linear-gradient(45deg, ${BONE} 0 1px, transparent 1px 16px)`,
        }}
      />

      {/* Top bar: wordmark + meta */}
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
          <div style={{ width: 8, height: 28, background: LIME, display: 'flex' }} />
          <div style={{ display: 'flex', gap: 0 }}>
            <span>IRON</span>
            <span style={{ color: LIME }}>.</span>
            <span>VOLUME</span>
          </div>
        </div>
        <span style={{ color: IRON }}>v4 · 2026</span>
      </div>

      {/* Main headline */}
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

      {/* Bottom stat strip */}
      <div
        style={{
          position: 'absolute',
          bottom: 48,
          left: 64,
          right: 64,
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: `2px solid ${BONE}`,
          paddingTop: 24,
          fontSize: 18,
          letterSpacing: 4,
          textTransform: 'uppercase',
          fontWeight: 700,
        }}
      >
        <span>ironvolume.com</span>
        <span style={{ color: IRON }}>100+ exercises · 5 formats · ∞ workouts</span>
      </div>
    </div>,
    size
  )
}
