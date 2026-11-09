'use client'

import React from 'react'
import { MoreOptions } from '@/components/ui/more-options'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { EQUIPMENT_PRESETS, detectPreset, type EquipmentPresetId } from '@/lib/equipmentPresets'
import type { Equipment } from '@/types/workouts'
import { ChoiceChips, chipClass } from '@/components/ui/choice-chips'

interface CustomizeDrawerEquipmentProps {
  selectedEquipment: Equipment[]
  onApplyPreset: (id: EquipmentPresetId) => void
  onToggleEquipment: (value: Equipment) => void
}

// Preset buttons plus the individual-equipment fine-tune list. Split out of
// CustomizeDrawer to keep that component's line count down.
export const CustomizeDrawerEquipment: React.FC<CustomizeDrawerEquipmentProps> = ({
  selectedEquipment,
  onApplyPreset,
  onToggleEquipment,
}) => {
  const activePreset = detectPreset(selectedEquipment)

  return (
    <div>
      <ChoiceChips
        legend="Where are you training?"
        options={EQUIPMENT_PRESETS.map((preset) => ({ value: preset.id, label: preset.label }))}
        value={activePreset ?? ''}
        onChange={(id) => id && onApplyPreset(id)}
        hint={
          EQUIPMENT_PRESETS.find((preset) => preset.id === activePreset)?.description ??
          'Custom selection'
        }
      />
      <MoreOptions
        className="mt-2 border-t-0 pt-0"
        label={`Fine-tune equipment (${selectedEquipment.length})`}
        changed={activePreset ? [] : ['Custom selection']}
      >
        <div className="flex flex-wrap gap-2" role="group" aria-label="Available equipment">
          {WORKOUT_CONFIG.equipmentOptions.map((equipment) => {
            const active = selectedEquipment.includes(equipment.value)
            return (
              <button
                key={equipment.value}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleEquipment(equipment.value)}
                className={chipClass(active, 'sm')}
              >
                {equipment.label}
              </button>
            )
          })}
        </div>
      </MoreOptions>
    </div>
  )
}
