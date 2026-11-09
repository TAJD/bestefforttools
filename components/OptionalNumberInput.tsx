import { useState } from 'react'

interface OptionalNumberInputProps {
  value: number | undefined
  onChange: (next: number | undefined) => void
  min: number
  max: number
  step?: number | string
  className?: string
  placeholder?: string
}

const clamp = (n: number, min: number, max: number) => Math.min(max, Math.max(min, n))

/**
 * A number field that may be left empty. Text is kept locally so partial
 * input ("5" on the way to "50") can be typed, but only in-range values are
 * saved; anything else is clamped when the field loses focus.
 */
export function OptionalNumberInput({
  value,
  onChange,
  min,
  max,
  step,
  className,
  placeholder,
}: OptionalNumberInputProps) {
  const [text, setText] = useState(value === undefined ? '' : String(value))
  const [syncedValue, setSyncedValue] = useState(value)

  if (value !== syncedValue) {
    setSyncedValue(value)
    const shown = text.trim() === '' ? undefined : Number(text)
    if (shown !== value) setText(value === undefined ? '' : String(value))
  }

  const handleChange = (next: string) => {
    setText(next)
    if (next.trim() === '') return onChange(undefined)
    const parsed = Number(next)
    if (Number.isFinite(parsed) && parsed >= min && parsed <= max) onChange(parsed)
  }

  const handleBlur = () => {
    if (text.trim() === '') return
    const parsed = Number(text)
    const committed = Number.isFinite(parsed) ? clamp(parsed, min, max) : value
    setText(committed === undefined ? '' : String(committed))
    if (committed !== value) onChange(committed)
  }

  return (
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      value={text}
      onChange={(e) => handleChange(e.target.value)}
      onBlur={handleBlur}
      className={className}
      placeholder={placeholder}
    />
  )
}
