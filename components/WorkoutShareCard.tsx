import * as React from 'react'

import type { GeneratedWorkout, WorkoutFocus, WorkoutType } from '@/types/workouts'

const FOCUS_LABEL: Record<WorkoutFocus, string> = {
  total: 'Total Body',
  lower: 'Lower',
  upper: 'Upper',
}

const TYPE_LABEL: Record<WorkoutType, string> = {
  couplet: 'Couplet',
  triplet: 'Triplet',
  totalreps: 'Total Reps',
  '21-15-9': '21-15-9',
  emom: 'EMOM',
}

interface Props {
  workout: GeneratedWorkout
  type: WorkoutType
  focus: WorkoutFocus
  /**
   * Workout-config target. For non-totalreps types this is in MINUTES (the UI
   * unit), to match what users typed in. Totalreps stores the rep count.
   */
  targetTime: number
  seed?: string | null
}

/**
 * Brutalist-branded card rendered off-screen for `html-to-image` capture.
 * Hard-coded colors (not Tailwind tokens) because html-to-image flattens
 * styles on capture and CSS-variable-based colors don't always resolve
 * reliably in the cloned subtree.
 */
export const WorkoutShareCard = React.forwardRef<HTMLDivElement, Props>(function WorkoutShareCard(
  { workout, type, focus, targetTime, seed },
  ref
) {
  const minutes = type === 'totalreps' ? null : targetTime
  const reps = type === 'totalreps' ? targetTime : null
  const focusLabel = FOCUS_LABEL[focus] ?? focus
  const typeLabel = TYPE_LABEL[type] ?? type
  const estMinutes = Math.round(workout.estimatedTime / 60)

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
      {/* Brand header */}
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
          {typeLabel}
        </div>
      </div>

      {/* Title block */}
      <div style={{ marginBottom: 40 }}>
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
          {focusLabel} · {minutes !== null ? `${minutes} min target` : `${reps} reps target`}
        </div>
        <div
          style={{
            fontSize: 64,
            fontWeight: 900,
            lineHeight: 1.05,
            letterSpacing: '-0.02em',
          }}
        >
          {estMinutes} min · {workout.movements.length} movement
          {workout.movements.length === 1 ? '' : 's'}
        </div>
      </div>

      {/* Movements */}
      <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {workout.movements.map((m, i) => {
          const unit =
            m.exercise.modality === 'time'
              ? 's'
              : m.exercise.modality === 'calories'
                ? ' cal'
                : ' reps'
          return (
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
              <span style={{ minWidth: 120, fontWeight: 800 }}>
                {m.units}
                {unit}
              </span>
              <span style={{ flex: 1 }}>{m.exercise.name}</span>
            </li>
          )
        })}
      </ul>

      {workout.rounds > 1 && (
        <div
          style={{
            marginTop: 24,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}
        >
          {workout.rounds} rounds
        </div>
      )}

      {/* Footer */}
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
        <span>ironvolume.com/workout-generator{seed ? `?seed=${seed}` : ''}</span>
        {seed && (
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
            Seed {seed}
          </span>
        )}
      </div>
    </div>
  )
})
