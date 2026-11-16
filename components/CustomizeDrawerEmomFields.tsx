'use client'

import React from 'react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { ChoiceChips } from '@/components/ui/choice-chips'
import type { EmomMode } from '@/types/workouts'

const EMOM_MODE_LABELS: Record<EmomMode, string> = {
  single: 'Single',
  alternating: 'Alternating',
  combo: 'Combo',
}

interface CustomizeDrawerEmomFieldsProps {
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
  onChangeEmomMode: (v: EmomMode) => void
  onChangeEmomInterval: (v: number) => void
  onChangeEmomTotal: (v: number) => void
}

// EMOM mode/interval/total selects — only rendered when the user has
// already opted into EMOM as the workout type. Split out of
// CustomizeDrawerAdvanced to keep that component's line count down.
export const CustomizeDrawerEmomFields: React.FC<CustomizeDrawerEmomFieldsProps> = ({
  emomMode,
  emomInterval,
  emomTotal,
  onChangeEmomMode,
  onChangeEmomInterval,
  onChangeEmomTotal,
}) => {
  return (
    <div className="space-y-5">
      <ChoiceChips
        legend="EMOM style"
        size="sm"
        options={WORKOUT_CONFIG.emomModeOptions.map((o) => ({
          value: o.value,
          label: EMOM_MODE_LABELS[o.value as EmomMode] ?? o.label,
        }))}
        value={emomMode}
        onChange={(v) => onChangeEmomMode(v as EmomMode)}
        hint={WORKOUT_CONFIG.emomModeOptions.find((o) => o.value === emomMode)?.label}
      />
      <ChoiceChips
        legend="Work every"
        size="sm"
        options={WORKOUT_CONFIG.emomIntervalOptions.map((o) => ({
          value: o.value,
          label: `${o.value} min`,
        }))}
        value={emomInterval}
        onChange={onChangeEmomInterval}
      />
      <ChoiceChips
        legend="Total time"
        size="sm"
        options={WORKOUT_CONFIG.emomTotalOptions.map((o) => ({
          value: o.value,
          label: o.label.replace(' minutes', ' min'),
        }))}
        value={emomTotal}
        onChange={onChangeEmomTotal}
        hint={
          emomTotal % emomInterval === 0
            ? undefined
            : `Runs for ${Math.floor(emomTotal / emomInterval) * emomInterval} min: ${Math.floor(emomTotal / emomInterval)} rounds of ${emomInterval} min.`
        }
      />
    </div>
  )
}
