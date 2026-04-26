import { ImageResponse } from 'next/og'

export const alt = 'Iron Volume — Field Notes'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const INK = '#0A0A0A'
const BONE = '#F5F2EC'
const LIME = '#D4FF00'
const IRON = '#6B7278'

export default function BlogIndexOG() {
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
        <span>ironvolume.com/blog</span>
        <span style={{ color: IRON }}>Read ↗</span>
      </div>
    </div>,
    size
  )
}
