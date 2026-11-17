'use client'

import React from 'react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { detectPreset } from '@/lib/equipmentPresets'
import { type UserPrefs } from '@/lib/userPrefs'
import { Badge } from '@/components/ui/badge'
import { formatOptionLabel } from '@/lib/formatOptions'
import type { EmomMode, Equipment, FormatOptions, InjuryFlag, WorkoutType } from '@/types/workouts'

interface ActiveSettingsChipsProps {
  type: WorkoutType
  selectedEquipment: Equipment[]
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
  formatOptions?: FormatOptions
  userPrefs: UserPrefs | null
  overloadOn: boolean
  bookendOn: boolean
  onClick: () => void
}

const INJURY_LABEL: Record<InjuryFlag, string> = {
  knee: 'No knee moves',
  back: 'No back moves',
  shoulder: 'No shoulder moves',
  wrist: 'No wrist moves',
  ankle: 'No ankle moves',
}

function buildEmomChip(mode: EmomMode, interval: number, total: number): string {
  const modeLabel = WORKOUT_CONFIG.emomModeOptions.find((o) => o.value === mode)?.label
  const modeSuffix = mode !== 'single' && modeLabel ? ` · ${modeLabel.split(' (')[0]}` : ''
  return `EMOM ${interval}min/round · ${total} min total${modeSuffix}`
}

function buildEquipmentChip(selectedEquipment: Equipment[]): string {
  const preset = detectPreset(selectedEquipment)
  if (!preset) return 'Custom equipment'
  if (preset === 'home') return ''
  return preset.charAt(0).toUpperCase() + preset.slice(1)
}

// Non-default settings only — the header line above already shows
// focus/type/time, so this row exists to surface everything else that's
// active without requiring a drawer open.
function buildChips(props: ActiveSettingsChipsProps): string[] {
  const {
    type,
    selectedEquipment,
    emomMode,
    emomInterval,
    emomTotal,
    userPrefs,
    overloadOn,
    bookendOn,
  } = props
  const chips: string[] = []

  if (type === 'emom') chips.push(buildEmomChip(emomMode, emomInterval, emomTotal))

  const formatChip = formatOptionLabel(type, props.formatOptions)
  if (formatChip) chips.push(formatChip)

  const equipmentChip = buildEquipmentChip(selectedEquipment)
  if (equipmentChip) chips.push(equipmentChip)

  if (userPrefs?.intensityTier) {
    chips.push(
      `${userPrefs.intensityTier.charAt(0).toUpperCase()}${userPrefs.intensityTier.slice(1)} intensity`
    )
  }

  for (const flag of userPrefs?.injuryFlags ?? []) {
    chips.push(INJURY_LABEL[flag])
  }

  if (overloadOn) chips.push('Progressive overload')
  if (bookendOn) chips.push('Warm-up + cooldown')

  return chips
}

export const ActiveSettingsChips: React.FC<ActiveSettingsChipsProps> = (props) => {
  const chips = buildChips(props)
  if (chips.length === 0) return null

  return (
    <div className="mt-3 flex flex-wrap gap-2" aria-label="Active custom settings">
      {chips.map((chip) => (
        <button key={chip} type="button" onClick={props.onClick}>
          <Badge variant="secondary">{chip}</Badge>
        </button>
      ))}
    </div>
  )
}
