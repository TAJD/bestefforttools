'use client'

import React from 'react'
import { HelpTooltip } from '@/components/HelpTooltip'

interface FormFieldHelperProps {
  label: string
  helpText: string
  children: React.ReactNode
  id?: string
}

export const FormFieldHelper: React.FC<FormFieldHelperProps> = ({
  label,
  helpText,
  children,
  id,
}) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <label htmlFor={id} className="text-sm font-medium text-fg">
          {label}
        </label>
        <HelpTooltip content={helpText} />
      </div>
      {children}
    </div>
  )
}

export const WorkoutFormHelpers = {
  focus: {
    label: 'Workout Focus',
    helpText:
      'Choose which muscle groups or training style to target. Upper Body focuses on chest, shoulders, arms, and back. Lower Body targets legs, glutes, and lower body power. Full Body uses compound movements. Cardio emphasizes cardiovascular exercises.',
  },
  type: {
    label: 'Workout Type',
    helpText:
      'Select the style and intensity of your workout. WOD (Workout of the Day) is high-intensity structured training. Warm-up prepares your body with light exercises. Finisher provides short, intense exercises to end your session. Strength focuses on building muscle and power.',
  },
  time: {
    label: 'Target Time',
    helpText:
      'Choose how long you want your workout to last. Shorter times (10-15 min) are great for quick sessions. Medium durations (20-30 min) work for standard workouts. Longer times (45+ min) are for extended training sessions.',
  },
  equipment: {
    label: 'Available Equipment',
    helpText:
      'Select only the equipment you have access to. The workout will be generated using only your selected equipment. More equipment options provide greater exercise variety. You can train with bodyweight only or use a full gym setup.',
  },
}
