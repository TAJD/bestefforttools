import type { ReactNode } from 'react'

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_CONTENT_TYPE = 'image/png'

export const INK = '#0A0A0A'
export const BONE = '#F5F2EC'
export const LIME = '#D4FF00'
export const IRON = '#6B7278'

interface OgCardOptions {
  /** Card background color — defaults to BONE */
  background?: string
  /** Foreground (text) color — defaults to INK */
  color?: string
  /** Color of the vertical bar before the wordmark — defaults to INK */
  barColor?: string
  /** Color of the "." separator in the wordmark — defaults to IRON */
  dotColor?: string
  /** Text shown on the right of the top bar — defaults to "/ Field notes" */
  topBarRight?: string
  /** Optional absolute-positioned overlay rendered before other content (e.g. hatching) */
  overlay?: ReactNode
  /** Main content rendered between the top bar and bottom strip */
  children: ReactNode
  /** Bottom-left label — defaults to "ironvolume.com" */
  bottomLeft?: string
  /** Bottom-right label — defaults to "Read ↗" */
  bottomRight?: string
  /** Border width on the bottom strip top border — defaults to 3 */
  bottomBorderWidth?: number
  /** Border color on the bottom strip top border — defaults to INK */
  bottomBorderColor?: string
}

export function renderOgCard({
  background = BONE,
  color = INK,
  barColor = INK,
  dotColor = IRON,
  topBarRight = '/ Field notes',
  overlay,
  children,
  bottomLeft = 'ironvolume.com',
  bottomRight = 'Read ↗',
  bottomBorderWidth = 3,
  bottomBorderColor = INK,
}: OgCardOptions) {
  return (
    <div
      style={{
        display: 'flex',
        boxSizing: 'border-box',
        width: '100%',
        height: '100%',
        background,
        color,
        fontFamily: 'sans-serif',
        padding: 64,
        position: 'relative',
      }}
    >
      {overlay}

      {/* Top bar: wordmark + right text */}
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
          <div style={{ width: 8, height: 28, background: barColor, display: 'flex' }} />
          <div style={{ display: 'flex', gap: 0 }}>
            <span>IRON</span>
            <span style={{ color: dotColor }}>.</span>
            <span>VOLUME</span>
          </div>
        </div>
        <span style={{ color: IRON }}>{topBarRight}</span>
      </div>

      {/* Main content */}
      {children}

      {/* Bottom strip */}
      <div
        style={{
          position: 'absolute',
          bottom: 48,
          left: 64,
          right: 64,
          display: 'flex',
          justifyContent: 'space-between',
          borderTop: `${bottomBorderWidth}px solid ${bottomBorderColor}`,
          paddingTop: 24,
          fontSize: 18,
          letterSpacing: 4,
          textTransform: 'uppercase',
          fontWeight: 700,
        }}
      >
        <span>{bottomLeft}</span>
        <span style={{ color: IRON }}>{bottomRight}</span>
      </div>
    </div>
  )
}
