import type { ReactNode } from 'react'
import { FIELD_LABEL, OPTION_CARD, OPTION_CHECKBOX } from '@/components/ui/tool-panel'
import { HYROX_EXERCISES } from '@/lib/hyroxExerciseData'
import { cn } from '@/lib/utils'

interface StationPickerProps {
  legend: string
  idPrefix: string
  selectedIds: number[]
  onToggle: (id: number, checked: boolean) => void
  isDisabled?: (id: number, checked: boolean) => boolean
  actions?: ReactNode
  footer?: ReactNode
}

export function StationPicker({
  legend,
  idPrefix,
  selectedIds,
  onToggle,
  isDisabled,
  actions,
  footer,
}: StationPickerProps) {
  return (
    <fieldset className="space-y-3">
      <legend className={cn(FIELD_LABEL, 'mb-0')}>{legend}</legend>
      {actions}
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {HYROX_EXERCISES.map((exercise) => {
          const checked = selectedIds.includes(exercise.id)
          const disabled = isDisabled?.(exercise.id, checked) ?? false
          return (
            <label
              key={exercise.id}
              htmlFor={`${idPrefix}-${exercise.id}`}
              className={cn(
                OPTION_CARD,
                'items-center',
                disabled && 'cursor-not-allowed opacity-50'
              )}
            >
              <input
                id={`${idPrefix}-${exercise.id}`}
                type="checkbox"
                checked={checked}
                disabled={disabled}
                onChange={(e) => onToggle(exercise.id, e.target.checked)}
                className={cn(OPTION_CHECKBOX, 'mt-0')}
              />
              <span className="text-sm font-medium">{exercise.name}</span>
            </label>
          )
        })}
      </div>
      {footer}
    </fieldset>
  )
}
