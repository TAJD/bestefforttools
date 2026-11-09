'use client'

import React from 'react'
import { MoreOptions } from '@/components/ui/more-options'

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

      <MoreOptions
        label="Advanced settings"
        defaultOpen={type === 'emom'}
        changed={[
          ...(overloadOn ? ['Progressive overload'] : []),
          ...(bookendOn ? ['Warm-up & cool-down'] : []),
        ]}
        onReset={() => {
          onChangeOverload(false)
          onChangeBookend(false)
        }}
      >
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
      </MoreOptions>
    </div>
  )
}
