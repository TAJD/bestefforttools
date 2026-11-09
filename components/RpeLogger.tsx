'use client'

import React from 'react'

import type { GeneratedWorkout, WorkoutType } from '@/types/workouts'
import { Button } from '@/components/ui/button'
import { MoreOptions } from '@/components/ui/more-options'
import { NumberField } from '@/components/ui/number-field'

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
    <MoreOptions label="Log how hard it felt (RPE)" changed={filled.length > 0 ? [summary] : []}>
      <div className="space-y-3">
        {movements.map((m, i) => (
          <NumberField
            key={i}
            label={`RPE for ${m.exercise.name}`}
            hideLabel
            min={1}
            max={10}
            emptyValue={0}
            live
            placeholder="1–10"
            value={rpeValues[i] ?? 0}
            onChange={(v) => {
              const next = [...rpeValues]
              next[i] = v === 0 ? undefined : v
              onChangeRpe(next)
            }}
            inputClassName="w-20 text-center text-base"
            trailing={
              <span className="min-w-0 flex-1 truncate text-sm text-fg">{m.exercise.name}</span>
            }
          />
        ))}
        <p className="text-xs text-fg-muted">1 = very easy, 10 = everything you had.</p>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
            {summary}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onSaveRpe}
            className="min-h-[44px]"
          >
            {rpeStatus ?? 'Save RPE'}
          </Button>
        </div>
        <div role="status" aria-live="polite" className="sr-only">
          {rpeStatus ?? ''}
        </div>
      </div>
    </MoreOptions>
  )
}
