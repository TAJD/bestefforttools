import { useEffect, useId } from 'react'
import { cn } from '@/lib/utils'
import { FIELD_LABEL } from './tool-panel'
import { useBoundedNumberField } from './use-bounded-number-field'

interface NumberFieldProps {
  label: string
  value: number
  onChange: (next: number) => void
  min: number
  max: number
  step?: number
  unit?: string
  hint?: string
  id?: string
  hideLabel?: boolean
  className?: string
  inputClassName?: string
  onValidChange?: (valid: boolean) => void
  errorText?: string
}

export function NumberField({
  label,
  value,
  onChange,
  min,
  max,
  step = 1,
  unit,
  hint,
  id,
  hideLabel = false,
  className,
  inputClassName,
  onValidChange,
  errorText,
}: NumberFieldProps) {
  const autoId = useId()
  const inputId = id ?? autoId
  const field = useBoundedNumberField({ value, onChange, min, max })
  const describedBy = [
    hint ? `${inputId}-hint` : null,
    field.errorMessage ? `${inputId}-error` : null,
  ]
    .filter(Boolean)
    .join(' ')

  useEffect(() => {
    onValidChange?.(field.isValid)
  }, [field.isValid, onValidChange])

  return (
    <div className={className}>
      <label htmlFor={inputId} className={hideLabel ? 'sr-only' : FIELD_LABEL}>
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={inputId}
          type="text"
          inputMode={Number.isInteger(step) ? 'numeric' : 'decimal'}
          autoComplete="off"
          value={field.text}
          onChange={(e) => field.onTextChange(e.target.value)}
          onBlur={field.onBlur}
          onKeyDown={field.onKeyDown}
          aria-invalid={!field.isValid}
          aria-describedby={describedBy || undefined}
          className={cn(
            'h-12 w-24 rounded-none border-2 border-ink bg-bone px-3 font-mono text-lg text-fg',
            'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink',
            'aria-[invalid=true]:border-danger dark:border-bone dark:bg-ink dark:focus-visible:outline-lime',
            inputClassName
          )}
        />
        {unit && (
          <span className="font-mono text-sm text-fg-muted" aria-hidden="true">
            {unit}
          </span>
        )}
      </div>
      {hint && !field.errorMessage && (
        <p id={`${inputId}-hint`} className="mt-1 text-xs text-fg-muted">
          {hint}
        </p>
      )}
      {field.errorMessage && (
        <p
          id={`${inputId}-error`}
          role="alert"
          className="mt-1 text-xs text-danger-text dark:text-danger"
        >
          {errorText ?? field.errorMessage}
        </p>
      )}
    </div>
  )
}
