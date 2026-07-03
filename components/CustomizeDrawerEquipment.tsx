'use client'

import React, { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { EQUIPMENT_PRESETS, detectPreset, type EquipmentPresetId } from '@/lib/equipmentPresets'
import type { Equipment } from '@/types/workouts'

interface CustomizeDrawerEquipmentProps {
  selectedEquipment: Equipment[]
  onApplyPreset: (id: EquipmentPresetId) => void
  onToggleEquipment: (value: Equipment) => void
}

// Preset buttons plus the individual-equipment fine-tune list. Split out of
// CustomizeDrawer so that component's line count stays under cofferdam's
// Readability.MaxFunctionLength threshold.
export const CustomizeDrawerEquipment: React.FC<CustomizeDrawerEquipmentProps> = ({
  selectedEquipment,
  onApplyPreset,
  onToggleEquipment,
}) => {
  const [showEquipment, setShowEquipment] = useState(false)
  const activePreset = detectPreset(selectedEquipment)

  return (
    <div>
      <div className="text-paynes mb-2 text-sm font-medium dark:text-bone">
        Where are you training?
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Equipment preset">
        {EQUIPMENT_PRESETS.map((preset) => {
          const active = activePreset === preset.id
          return (
            <button
              key={preset.id}
              type="button"
              onClick={() => onApplyPreset(preset.id)}
              aria-pressed={active}
              className={`focus:ring-paynes min-h-[44px] rounded-none border px-4 py-2 text-sm font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                active
                  ? 'border-paynes bg-paynes text-powder'
                  : 'text-paynes hover:border-paynes border-ink bg-bone dark:border-bone dark:bg-ink-2 dark:text-bone'
              }`}
              title={preset.description}
            >
              {preset.label}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        onClick={() => setShowEquipment((v) => !v)}
        aria-expanded={showEquipment}
        className="hover:text-paynes mt-2 inline-flex items-center gap-1 text-sm text-fg-muted dark:text-bone"
      >
        {showEquipment ? (
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        )}
        Fine-tune equipment ({selectedEquipment.length})
      </button>
      {showEquipment && (
        <div className="mt-2 flex flex-wrap gap-2" role="group" aria-label="Available equipment">
          {WORKOUT_CONFIG.equipmentOptions.map((equipment) => {
            const active = selectedEquipment.includes(equipment.value)
            return (
              <button
                key={equipment.value}
                type="button"
                aria-pressed={active}
                onClick={() => onToggleEquipment(equipment.value)}
                className={`focus:ring-paynes min-h-[36px] rounded-none border px-3 py-1 text-xs font-medium transition focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  active
                    ? 'border-verdigris bg-verdigris/20 text-paynes dark:text-celeste'
                    : 'hover:border-paynes border-ink bg-bone text-fg-muted dark:border-bone dark:bg-ink-2 dark:text-bone'
                }`}
              >
                {equipment.label}
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
