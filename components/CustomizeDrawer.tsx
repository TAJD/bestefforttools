'use client'

import React, { useState } from 'react'
import { ChevronDown, ChevronUp, Share2, TrendingUp } from 'lucide-react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { EQUIPMENT_PRESETS, detectPreset, type EquipmentPresetId } from '@/lib/equipmentPresets'
import { type UserPrefs } from '@/lib/userPrefs'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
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

const INJURY_FLAGS: readonly InjuryFlag[] = ['knee', 'back', 'shoulder', 'wrist']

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
  const [showEquipment, setShowEquipment] = useState(false)
  const activePreset = detectPreset(selectedEquipment)
  const targetDisabled = type === '21-15-9' || type === 'emom'
  const targetPlaceholder =
    type === '21-15-9'
      ? 'Fixed rep scheme (21-15-9)'
      : type === 'emom'
        ? 'Configure EMOM below'
        : 'Select Time/Reps'
  const targetOptions =
    type === 'totalreps' ? WORKOUT_CONFIG.totalRepsOptions : WORKOUT_CONFIG.timeOptions
  return (
    <div className="mt-4 space-y-4 rounded-none border border-ink bg-bone-2 p-4 dark:border-gray-600 dark:bg-gray-700/50">
      <div className="grid gap-3 sm:grid-cols-3">
        <Select value={focus} onValueChange={(val) => onChangeFocus(val as WorkoutFocus)}>
          <SelectTrigger
            aria-label="Workout focus"
            className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
          >
            <SelectValue placeholder="Select Focus" />
          </SelectTrigger>
          <SelectContent className="border-verdigris bg-powder rounded-none border">
            {WORKOUT_CONFIG.focusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-paynes">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={type} onValueChange={(val) => onChangeType(val as WorkoutType)}>
          <SelectTrigger
            aria-label="Workout type"
            className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
          >
            <SelectValue placeholder="Select Workout Type" />
          </SelectTrigger>
          <SelectContent className="border-verdigris bg-powder rounded-none border">
            {WORKOUT_CONFIG.typeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-paynes">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={targetTime.toString()}
          onValueChange={(val) => onChangeTargetTime(Number(val))}
          disabled={targetDisabled}
        >
          <SelectTrigger
            aria-label="Target time or reps"
            className={`text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700 ${
              targetDisabled ? 'cursor-not-allowed opacity-50' : ''
            }`}
          >
            <SelectValue placeholder={targetPlaceholder} />
          </SelectTrigger>
          <SelectContent className="border-verdigris bg-powder rounded-none border">
            {targetOptions.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value.toString()}
                className="text-paynes"
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {type === 'emom' && (
        <div className="grid gap-3 sm:grid-cols-3">
          <Select value={emomMode} onValueChange={(val) => onChangeEmomMode(val as EmomMode)}>
            <SelectTrigger
              aria-label="EMOM mode"
              className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
            >
              <SelectValue placeholder="EMOM Mode" />
            </SelectTrigger>
            <SelectContent className="border-verdigris bg-powder rounded-none border">
              {WORKOUT_CONFIG.emomModeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value} className="text-paynes">
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={emomInterval.toString()}
            onValueChange={(val) => onChangeEmomInterval(Number(val))}
          >
            <SelectTrigger
              aria-label="EMOM interval"
              className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
            >
              <SelectValue placeholder="Interval" />
            </SelectTrigger>
            <SelectContent className="border-verdigris bg-powder rounded-none border">
              {WORKOUT_CONFIG.emomIntervalOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value.toString()}
                  className="text-paynes"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={emomTotal.toString()}
            onValueChange={(val) => onChangeEmomTotal(Number(val))}
          >
            <SelectTrigger
              aria-label="EMOM total time"
              className="text-paynes min-h-[44px] w-full rounded-none dark:border-gray-600 dark:bg-gray-700"
            >
              <SelectValue placeholder="Total Time" />
            </SelectTrigger>
            <SelectContent className="border-verdigris bg-powder rounded-none border">
              {WORKOUT_CONFIG.emomTotalOptions.map((option) => (
                <SelectItem
                  key={option.value}
                  value={option.value.toString()}
                  className="text-paynes"
                >
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      )}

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
                    : 'text-paynes hover:border-paynes border-ink bg-bone dark:border-gray-600 dark:bg-gray-700 dark:text-bone'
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
                      : 'hover:border-paynes border-ink bg-bone text-fg-muted dark:border-gray-600 dark:bg-gray-700 dark:text-bone'
                  }`}
                >
                  {equipment.label}
                </button>
              )
            })}
          </div>
        )}
      </div>

      <div className="space-y-3 border-t-2 border-ink pt-4 dark:border-bone">
        <div className="text-paynes mb-1 text-sm font-medium dark:text-bone">Personalization</div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="intensity-tier"
              className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted"
            >
              Intensity tier
            </label>
            <select
              id="intensity-tier"
              value={userPrefs?.intensityTier ?? ''}
              onChange={(e) =>
                onSetIntensityTier(e.target.value ? (e.target.value as IntensityTier) : undefined)
              }
              className="h-10 w-full border-2 border-ink bg-bone px-2 text-sm text-fg dark:border-bone dark:bg-ink-2"
            >
              <option value="">Any</option>
              <option value="light">Light</option>
              <option value="medium">Medium</option>
              <option value="heavy">Heavy</option>
            </select>
          </div>

          <div>
            <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
              Injury flags
            </span>
            <div className="flex flex-wrap gap-2">
              {INJURY_FLAGS.map((flag) => {
                const active = userPrefs?.injuryFlags.includes(flag) ?? false
                return (
                  <button
                    key={flag}
                    type="button"
                    onClick={() => onToggleInjury(flag)}
                    aria-pressed={active}
                    className={`min-h-[36px] border-2 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest ${
                      active
                        ? 'border-ink bg-red-600 text-bone dark:border-bone'
                        : 'border-ink bg-bone text-fg hover:bg-ink hover:text-bone dark:border-bone dark:bg-ink-2 dark:text-bone'
                    }`}
                    aria-label={`Exclude movements that aggravate the ${flag}`}
                  >
                    {flag}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <label className="flex cursor-pointer items-center gap-2 pt-2">
          <input
            type="checkbox"
            checked={overloadOn}
            onChange={(e) => onChangeOverload(e.target.checked)}
            className="h-4 w-4 accent-current"
          />
          <span className="inline-flex items-center gap-1 text-sm text-fg">
            <TrendingUp className="h-4 w-4" aria-hidden="true" /> Progressive overload (+2.5%)
          </span>
        </label>
        <p className="text-xs text-fg-muted">
          When on, generated rep/calorie counts are bumped 2.5% so re-rolls trend up over time.
        </p>

        <label className="flex cursor-pointer items-center gap-2 pt-2">
          <input
            type="checkbox"
            checked={bookendOn}
            onChange={(e) => onChangeBookend(e.target.checked)}
            className="h-4 w-4 accent-current"
          />
          <span className="text-sm text-fg">Include warm-up + cooldown</span>
        </label>
        <p className="text-xs text-fg-muted">
          Adds a focus-specific warm-up before the workout and a cooldown after.
        </p>
      </div>

      <div className="border-t-2 border-ink pt-4 dark:border-bone">
        <button
          type="button"
          onClick={onCopySetupLink}
          aria-label="Copy settings-only share link"
          title={
            'Copy a settings-only link — recipient lands on the same focus/type/equipment ' +
            'and rolls their own workout. Use the Share button on a generated workout to ' +
            'reproduce that exact workout instead.'
          }
          className="border-paynes text-paynes hover:bg-paynes hover:text-powder focus:ring-paynes inline-flex min-h-[44px] items-center gap-2 rounded-none border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-offset-2"
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Copy settings link
        </button>
        <p className="mt-1 text-xs text-fg-muted">
          Shares this configuration only — recipient generates their own workout. To share the exact
          workout you see, use the Share button after generating.
        </p>
        {shareStatus && (
          <div className="text-verdigris dark:text-celeste mt-2 break-all text-sm" role="status">
            {shareStatus}
          </div>
        )}
      </div>
    </div>
  )
}
