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
import type { EmomMode } from '@/types/workouts'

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
// CustomizeDrawerAdvanced to keep that component's line count under
// cofferdam's Readability.MaxFunctionLength threshold.
export const CustomizeDrawerEmomFields: React.FC<CustomizeDrawerEmomFieldsProps> = ({
  emomMode,
  emomInterval,
  emomTotal,
  onChangeEmomMode,
  onChangeEmomInterval,
  onChangeEmomTotal,
}) => {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Select value={emomMode} onValueChange={(val) => onChangeEmomMode(val as EmomMode)}>
        <SelectTrigger
          aria-label="EMOM mode"
          className="text-paynes min-h-[44px] w-full rounded-none dark:border-bone dark:bg-ink-2"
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
          className="text-paynes min-h-[44px] w-full rounded-none dark:border-bone dark:bg-ink-2"
        >
          <SelectValue placeholder="Interval" />
        </SelectTrigger>
        <SelectContent className="border-verdigris bg-powder rounded-none border">
          {WORKOUT_CONFIG.emomIntervalOptions.map((option) => (
            <SelectItem key={option.value} value={option.value.toString()} className="text-paynes">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Select value={emomTotal.toString()} onValueChange={(val) => onChangeEmomTotal(Number(val))}>
        <SelectTrigger
          aria-label="EMOM total time"
          className="text-paynes min-h-[44px] w-full rounded-none dark:border-bone dark:bg-ink-2"
        >
          <SelectValue placeholder="Total Time" />
        </SelectTrigger>
        <SelectContent className="border-verdigris bg-powder rounded-none border">
          {WORKOUT_CONFIG.emomTotalOptions.map((option) => (
            <SelectItem key={option.value} value={option.value.toString()} className="text-paynes">
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
