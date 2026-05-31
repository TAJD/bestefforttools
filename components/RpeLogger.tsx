'use client'

import React from 'react'

import type { GeneratedWorkout, WorkoutType } from '@/types/workouts'

interface RpeLoggerProps {
  movements: GeneratedWorkout['movements']
  rpeValues: (number | undefined)[]
  rpeStatus: string | null
  onChangeRpe: (next: (number | undefined)[]) => void
  onSaveRpe: () => void
  // RpeLogger short-circuits to null when these conditions are unmet — keeps
  // the parent's render flat (no `&&` guard at the call site).
  currentEntryId: string | null
  type: WorkoutType
}

function computeAverageRpe(
  movements: GeneratedWorkout['movements'],
  rpeValues: (number | undefined)[]
) {
  let totalWork = 0
  let weighted = 0
  for (let i = 0; i < movements.length; i++) {
    const v = rpeValues[i]
    if (typeof v !== 'number') continue
    const w = movements[i].units * movements[i].exercise.timePerStandardMeasure
    totalWork += w
    weighted += v * w
  }
  return totalWork > 0 ? Math.round((weighted / totalWork) * 10) / 10 : 0
}

export const RpeLogger: React.FC<RpeLoggerProps> = ({
  movements,
  rpeValues,
  rpeStatus,
  onChangeRpe,
  onSaveRpe,
  currentEntryId,
  type,
}) => {
  if (!currentEntryId || type === 'emom') return null
  const filled = rpeValues.filter((v): v is number => typeof v === 'number')
  const summary =
    filled.length === 0
      ? 'Workout RPE: —'
      : `Workout RPE: ~${computeAverageRpe(movements, rpeValues)}`
  return (
    <details className="border-2 border-ink p-3 dark:border-bone">
      <summary className="cursor-pointer font-mono text-[10px] font-bold uppercase tracking-widest text-fg">
        Log RPE (rate of perceived exertion)
      </summary>
      <div className="mt-3 space-y-2">
        {movements.map((m, i) => (
          <div key={i} className="flex items-center gap-3">
            <span className="flex-1 truncate text-sm dark:text-bone">{m.exercise.name}</span>
            <input
              type="number"
              min={1}
              max={10}
              step={1}
              value={rpeValues[i] ?? ''}
              onChange={(e) => {
                const v = e.target.value ? Number(e.target.value) : undefined
                const next = [...rpeValues]
                next[i] = v && v >= 1 && v <= 10 ? v : undefined
                onChangeRpe(next)
              }}
              placeholder="1-10"
              className="h-9 w-20 border-2 border-ink bg-bone px-2 text-sm text-fg dark:border-bone dark:bg-ink-2"
              aria-label={`RPE for ${m.exercise.name}`}
            />
          </div>
        ))}
        <div className="flex items-center justify-between pt-2">
          <span className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
            {summary}
          </span>
          <button
            type="button"
            onClick={onSaveRpe}
            className="border-2 border-ink bg-bone px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone dark:border-bone dark:bg-ink dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
          >
            {rpeStatus ?? 'Save RPE'}
          </button>
        </div>
        <div role="status" aria-live="polite" className="sr-only">
          {rpeStatus ?? ''}
        </div>
      </div>
    </details>
  )
}
