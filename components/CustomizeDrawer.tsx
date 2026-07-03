'use client'

import React, { useState } from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'

import { type EquipmentPresetId } from '@/lib/equipmentPresets'
import { type UserPrefs } from '@/lib/userPrefs'
import { CustomizeDrawerBasics } from '@/components/CustomizeDrawerBasics'
import { CustomizeDrawerAdvanced } from '@/components/CustomizeDrawerAdvanced'
import { CustomizeDrawerEquipment } from '@/components/CustomizeDrawerEquipment'
import type {
  EmomMode,
  Equipment,
  InjuryFlag,
  IntensityTier,
  WorkoutFocus,
  WorkoutType,
} from '@/types/workouts'

interface CustomizeDrawerProps {
  focus: WorkoutFocus
  type: WorkoutType
  targetTime: number
  selectedEquipment: Equipment[]
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
  userPrefs: UserPrefs | null
  overloadOn: boolean
  bookendOn: boolean
  shareStatus: string | null
  onChangeFocus: (v: WorkoutFocus) => void
  onChangeType: (v: WorkoutType) => void
  onChangeTargetTime: (v: number) => void
  onChangeEmomMode: (v: EmomMode) => void
  onChangeEmomInterval: (v: number) => void
  onChangeEmomTotal: (v: number) => void
  onApplyPreset: (id: EquipmentPresetId) => void
  onToggleEquipment: (value: Equipment) => void
  onSetIntensityTier: (tier: IntensityTier | undefined) => void
  onToggleInjury: (flag: InjuryFlag) => void
  onChangeOverload: (on: boolean) => void
  onChangeBookend: (on: boolean) => void
  onCopySetupLink: () => void
}

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  focus,
  type,
  targetTime,
  selectedEquipment,
  emomMode,
  emomInterval,
  emomTotal,
  userPrefs,
  overloadOn,
  bookendOn,
  shareStatus,
  onChangeFocus,
  onChangeType,
  onChangeTargetTime,
  onChangeEmomMode,
  onChangeEmomInterval,
  onChangeEmomTotal,
  onApplyPreset,
  onToggleEquipment,
  onSetIntensityTier,
  onToggleInjury,
  onChangeOverload,
  onChangeBookend,
  onCopySetupLink,
}) => {
  // Advanced starts open when EMOM is already selected — its interval/total
  // config lives in Advanced but is required to generate a sensible workout,
  // so don't hide it behind an extra click for someone who already opted in.
  const [showAdvanced, setShowAdvanced] = useState(type === 'emom')

  return (
    <div className="mt-4 space-y-4 rounded-none border border-ink bg-bone-2 p-4 dark:border-bone dark:bg-ink-2/50">
      <CustomizeDrawerBasics
        focus={focus}
        type={type}
        targetTime={targetTime}
        onChangeFocus={onChangeFocus}
        onChangeType={onChangeType}
        onChangeTargetTime={onChangeTargetTime}
      />

      <CustomizeDrawerEquipment
        selectedEquipment={selectedEquipment}
        onApplyPreset={onApplyPreset}
        onToggleEquipment={onToggleEquipment}
      />

      <button
        type="button"
        onClick={() => setShowAdvanced((v) => !v)}
        aria-expanded={showAdvanced}
        className={
          'hover:text-paynes mt-2 inline-flex items-center gap-1 border-t-2 border-ink pt-4 ' +
          'text-paynes text-sm font-medium dark:border-bone dark:text-bone'
        }
      >
        {showAdvanced ? (
          <ChevronUp className="h-4 w-4" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4" aria-hidden="true" />
        )}
        Advanced settings
      </button>

      {showAdvanced && (
        <CustomizeDrawerAdvanced
          type={type}
          emomMode={emomMode}
          emomInterval={emomInterval}
          emomTotal={emomTotal}
          userPrefs={userPrefs}
          overloadOn={overloadOn}
          bookendOn={bookendOn}
          shareStatus={shareStatus}
          onChangeEmomMode={onChangeEmomMode}
          onChangeEmomInterval={onChangeEmomInterval}
          onChangeEmomTotal={onChangeEmomTotal}
          onSetIntensityTier={onSetIntensityTier}
          onToggleInjury={onToggleInjury}
          onChangeOverload={onChangeOverload}
          onChangeBookend={onChangeBookend}
          onCopySetupLink={onCopySetupLink}
        />
      )}
    </div>
  )
}
