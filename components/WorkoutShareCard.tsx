import * as React from 'react'

import type { SharePayload } from '@/lib/sharePayload'

interface Props {
  payload: SharePayload
}

/**
 * Brutalist-branded card rendered off-screen for `html-to-image` capture.
 * Generic — driven entirely by `SharePayload`, so every generator (main
 * workout, Hyrox WOD, Hyrox Transition, Hyrox Generic, Deck of Cards)
 * uses the same card.
 *
 * Hard-coded colors (not Tailwind tokens) because html-to-image flattens
 * styles on capture and CSS-variable-based colors don't always resolve
 * reliably in the cloned subtree.
 */
export const WorkoutShareCard = React.forwardRef<HTMLDivElement, Props>(function WorkoutShareCard(
  { payload },
  ref
) {
  const { badge, eyebrow, headline, rows, footnote, footerUrl, footerPill } = payload

  return (
    <div
      ref={ref}
      style={{
        width: 1080,
        padding: 64,
        background: '#F5F2EC',
        color: '#0A0A0A',
        fontFamily:
          'ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        border: '6px solid #0A0A0A',
        boxSizing: 'border-box',
      }}
    >
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '4px solid #0A0A0A',
          paddingBottom: 24,
          marginBottom: 32,
        }}
      >
        <div
          style={{
            fontSize: 14,
            fontWeight: 800,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
          }}
        >
          Iron Volume — Free Workout Generator
        </div>
        <div
          style={{
            background: '#D4FF00',
            color: '#0A0A0A',
            padding: '4px 12px',
            fontSize: 12,
            fontWeight: 800,
            letterSpacing: '0.3em',
            textTransform: 'uppercase',
            border: '2px solid #0A0A0A',
          }}
        >
          {badge}
        </div>
      </div>

      <div style={{ marginBottom: 40 }}>
        {eyebrow && (
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              letterSpacing: '0.25em',
              textTransform: 'uppercase',
              color: '#525252',
              marginBottom: 12,
            }}
          >
            {eyebrow}
          </div>
        )}
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
          }}
        >
          {headline}
        </div>
      </div>

      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {rows.map((row, i) => (
          <li
            key={i}
            style={{
              display: 'flex',
              alignItems: 'baseline',
              gap: 24,
              padding: '20px 0',
              borderBottom: '2px solid #0A0A0A',
              fontSize: 32,
              fontWeight: 600,
            }}
          >
            <span
              style={{
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
                fontSize: 24,
                color: '#525252',
                minWidth: 36,
              }}
            >
              {String(i + 1).padStart(2, '0')}
            </span>
            <span style={{ minWidth: 120, fontWeight: 800 }}>{row.primary}</span>
            <span style={{ flex: 1 }}>{row.secondary}</span>
          </li>
        ))}
      </ul>

      {footnote && (
        <div
          style={{
            marginTop: 24,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          {footnote}
        </div>
      )}

      <div
        style={{
          marginTop: 48,
          paddingTop: 24,
          borderTop: '4px solid #0A0A0A',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: 18,
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace',
        }}
      >
        <span>{footerUrl}</span>
        {footerPill && (
          <span
            style={{
              background: '#0A0A0A',
              color: '#D4FF00',
              padding: '4px 12px',
              fontWeight: 800,
              letterSpacing: '0.2em',
              textTransform: 'uppercase',
            }}
          >
            {footerPill}
          </span>
        )}
      </div>
    </div>
  )
})
