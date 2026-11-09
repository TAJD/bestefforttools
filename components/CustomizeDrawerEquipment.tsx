'use client'

import React, { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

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
  const [showEquipment, setShowEquipment] = useState(false)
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
      <button
        type="button"
        onClick={() => setShowEquipment((v) => !v)}
        aria-expanded={showEquipment}
        className="mt-3 inline-flex min-h-[44px] items-center gap-1 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted hover:text-fg"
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
                className={chipClass(active)}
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
