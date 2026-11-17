'use client'

import React from 'react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { ChoiceChips } from '@/components/ui/choice-chips'
import type { WorkoutFocus, WorkoutType } from '@/types/workouts'

const TYPE_CHIPS: Record<WorkoutType, { label: string; hint: string }> = {
  couplet: { label: 'Couplet', hint: '2 movements, alternated each round.' },
  triplet: { label: 'Triplet', hint: '3 movements, alternated each round.' },
  totalreps: { label: 'Rep goal', hint: 'Hit a total rep target instead of racing a clock.' },
  '21-15-9': { label: '21-15-9', hint: 'Three rounds of descending reps: 21, then 15, then 9.' },
  emom: {
    label: 'EMOM',
    hint: 'Every minute on the minute: do the work, rest for what is left of the minute.',
  },
  chipper: {
    label: 'Chipper',
    hint: 'One long list, done once in order. Chip away at big sets for time.',
  },
  ladder: {
    label: 'Ladder',
    hint: 'Two movements. Reps climb, fall, or climb then fall each round.',
  },
  deathby: {
    label: 'Death by',
    hint: 'One movement. Add reps every minute until you cannot finish inside the minute.',
  },
  everyx: {
    label: 'Every X',
    hint: 'A set task on a fixed clock, every 2 to 5 minutes. Finish early, rest until the next start.',
  },
}

const ON_THE_CLOCK: WorkoutType[] = ['emom', 'deathby', 'everyx']

const shortTime = (label: string) => label.replace(' minutes', ' min')

interface CustomizeDrawerBasicsProps {
  focus: WorkoutFocus
  type: WorkoutType
  targetTime: number
  onChangeFocus: (v: WorkoutFocus) => void
  onChangeType: (v: WorkoutType) => void
  onChangeTargetTime: (v: number) => void
}

export const CustomizeDrawerBasics: React.FC<CustomizeDrawerBasicsProps> = ({
  focus,
  type,
  targetTime,
  onChangeFocus,
  onChangeType,
  onChangeTargetTime,
}) => {
  const targetFixed =
    type === '21-15-9'
      ? 'Time: as fast as you can — the rep scheme is fixed.'
      : type === 'emom'
        ? 'Time: set by the EMOM settings below.'
        : type === 'deathby'
          ? 'Time: runs until you miss a minute.'
          : null
  const targetOptions =
    type === 'totalreps' ? WORKOUT_CONFIG.totalRepsOptions : WORKOUT_CONFIG.timeOptions

  return (
    <div className="space-y-5">
      <ChoiceChips
        legend="Focus"
        options={WORKOUT_CONFIG.focusOptions}
        value={focus}
        onChange={(v) => onChangeFocus(v as WorkoutFocus)}
      />
      <ChoiceChips
        legend="Type"
        options={WORKOUT_CONFIG.typeOptions.map((o) => ({
          value: o.value,
          label: TYPE_CHIPS[o.value as WorkoutType]?.label ?? o.label,
          group: ON_THE_CLOCK.includes(o.value as WorkoutType) ? 'On the clock' : 'For time',
        }))}
        value={type}
        onChange={(v) => onChangeType(v as WorkoutType)}
        hint={TYPE_CHIPS[type]?.hint}
      />
      {targetFixed ? (
        <p className="text-xs text-fg-muted">{targetFixed}</p>
      ) : (
        <ChoiceChips
          legend={type === 'totalreps' ? 'Rep target' : 'Time'}
          options={targetOptions.map((o) => ({ value: o.value, label: shortTime(o.label) }))}
          value={targetTime}
          onChange={onChangeTargetTime}
        />
      )}
    </div>
  )
}
