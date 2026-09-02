'use client'

import { useEffect } from 'react'
import { useBoundedNumberField } from './useBoundedNumberField'

interface BoundedNumberInputProps {
  id: string
  label: string
  min: number
  max: number
  step?: number
  value: number
  onChange: (next: number) => void
  onValidChange?: (valid: boolean) => void
}

export function BoundedNumberInput({
  id,
  label,
  min,
  max,
  step,
  value,
  onChange,
  onValidChange,
}: BoundedNumberInputProps) {
  const field = useBoundedNumberField({ value, onChange, min, max })

  useEffect(() => {
    onValidChange?.(field.isValid)
  }, [field.isValid, onValidChange])

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-fg">
        {label}
      </label>
      <input
        id={id}
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        step={step}
        value={field.text}
        onChange={(e) => field.onTextChange(e.target.value)}
        onBlur={field.onBlur}
        onKeyDown={field.onKeyDown}
        aria-invalid={!field.isValid}
        aria-describedby={field.errorMessage ? `${id}-error` : undefined}
        className="h-12 w-full rounded-none border border-ink bg-bone px-3 text-fg dark:border-bone dark:bg-ink-2"
      />
      {field.errorMessage && (
        <p id={`${id}-error`} className="mt-1 text-xs text-danger-text dark:text-danger">
          {field.errorMessage}
        </p>
      )}
    </div>
  )
}
