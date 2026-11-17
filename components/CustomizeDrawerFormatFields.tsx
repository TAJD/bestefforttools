'use client'

import React from 'react'

import { LADDER_SHAPES, LADDER_SHAPE_LABELS } from '@/lib/formatOptions'
import { ChoiceChips } from '@/components/ui/choice-chips'
import type { FormatOptions, LadderShape, WorkoutType } from '@/types/workouts'

interface CustomizeDrawerFormatFieldsProps {
  type: WorkoutType
  formatOptions?: FormatOptions
  onChange: (patch: FormatOptions) => void
}

const AUTO = { value: 0, label: 'Auto' }
const picked = (v: number) => (v === 0 ? undefined : v)

export const CustomizeDrawerFormatFields: React.FC<CustomizeDrawerFormatFieldsProps> = ({
  type,
  formatOptions,
  onChange,
}) => {
  if (type === 'ladder') {
    return (
      <ChoiceChips<LadderShape | 'auto'>
        legend="Ladder shape"
        size="sm"
        options={[
          { value: 'auto', label: 'Auto' },
          ...LADDER_SHAPES.map((value) => ({ value, label: LADDER_SHAPE_LABELS[value] })),
        ]}
        value={formatOptions?.ladderShape ?? 'auto'}
        onChange={(v) => onChange({ ladderShape: v === 'auto' ? undefined : v })}
        hint="Climb adds reps each round, descend takes them away, pyramid goes up then back down."
      />
    )
  }
  if (type === 'deathby') {
    return (
      <ChoiceChips
        legend="Reps added each minute"
        size="sm"
        options={[AUTO, ...[1, 2, 3].map((value) => ({ value, label: `+${value}` }))]}
        value={formatOptions?.deathByIncrement ?? 0}
        onChange={(v) => onChange({ deathByIncrement: picked(v) })}
        hint="Auto adds 2 for quick movements and 1 for slower ones."
      />
    )
  }
  if (type === 'everyx') {
    return (
      <ChoiceChips
        legend="Start a round every"
        size="sm"
        options={[AUTO, ...[2, 3, 4, 5].map((value) => ({ value, label: `${value} min` }))]}
        value={formatOptions?.everyXMinutes ?? 0}
        onChange={(v) => onChange({ everyXMinutes: picked(v) })}
        hint="Auto picks the interval from your time. Every session runs at least two rounds."
      />
    )
  }
  return null
}
