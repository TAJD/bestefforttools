'use client'

import React from 'react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { HelpTooltip } from '@/components/HelpTooltip'
import type { WorkoutFocus, WorkoutType } from '@/types/workouts'

const WORKOUT_TYPE_HELP =
  'Couplet = 2 movements alternated. Triplet = 3 movements alternated. Total Rep Goal = ' +
  'pick a rep target instead of a time. 21-15-9 = three rounds of descending reps (21, ' +
  'then 15, then 9). EMOM = Every Minute On the Minute — do the work, rest whatever time ' +
  'is left in that minute.'

const TARGET_PLACEHOLDERS: Partial<Record<WorkoutType, string>> = {
  '21-15-9': 'Fixed rep scheme (21-15-9)',
  emom: 'Configure EMOM below',
}

interface CustomizeDrawerBasicsProps {
  focus: WorkoutFocus
  type: WorkoutType
  targetTime: number
  onChangeFocus: (v: WorkoutFocus) => void
  onChangeType: (v: WorkoutType) => void
  onChangeTargetTime: (v: number) => void
}

// Focus / workout type / time — always visible, no click needed. Split out
// of CustomizeDrawer so that component's line count stays under cofferdam's
// Readability.MaxFunctionLength threshold.
export const CustomizeDrawerBasics: React.FC<CustomizeDrawerBasicsProps> = ({
  focus,
  type,
  targetTime,
  onChangeFocus,
  onChangeType,
  onChangeTargetTime,
}) => {
  const targetDisabled = type === '21-15-9' || type === 'emom'
  const targetPlaceholder = TARGET_PLACEHOLDERS[type] ?? 'Select Time/Reps'
  const targetOptions =
    type === 'totalreps' ? WORKOUT_CONFIG.totalRepsOptions : WORKOUT_CONFIG.timeOptions

  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Select value={focus} onValueChange={(val) => onChangeFocus(val as WorkoutFocus)}>
        <SelectTrigger
          aria-label="Workout focus"
          className="text-paynes min-h-[44px] w-full rounded-none dark:border-bone dark:bg-ink-2"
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

      <div className="flex items-center gap-1">
        <Select value={type} onValueChange={(val) => onChangeType(val as WorkoutType)}>
          <SelectTrigger
            aria-label="Workout type"
            className="text-paynes min-h-[44px] w-full rounded-none dark:border-bone dark:bg-ink-2"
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
        <HelpTooltip content={WORKOUT_TYPE_HELP} />
      </div>

      <Select
        value={targetTime.toString()}
        onValueChange={(val) => onChangeTargetTime(Number(val))}
        disabled={targetDisabled}
      >
        <SelectTrigger
          aria-label="Target time or reps"
          className={`text-paynes min-h-[44px] w-full rounded-none dark:border-bone dark:bg-ink-2 ${
            targetDisabled ? 'cursor-not-allowed opacity-50' : ''
          }`}
        >
          <SelectValue placeholder={targetPlaceholder} />
        </SelectTrigger>
        <SelectContent className="border-verdigris bg-powder rounded-none border">
          {targetOptions.map((option) => (
            <SelectItem key={option.value} value={option.value.toString()} className="text-paynes">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
