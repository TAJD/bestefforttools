import { useState, type KeyboardEvent } from 'react'

interface UseBoundedNumberFieldOptions {
  value: number
  onChange: (next: number) => void
  min: number
  max: number
  emptyValue?: number
  live?: boolean
  pad?: number
  integer?: boolean
}

interface BoundedNumberField {
  text: string
  isValid: boolean
  errorMessage: string | null
  onTextChange: (next: string) => void
  onBlur: () => void
  onKeyDown: (e: KeyboardEvent<HTMLInputElement>) => void
}

export function useBoundedNumberField({
  value,
  onChange,
  min,
  max,
  emptyValue,
  live = false,
  pad,
  integer = false,
}: UseBoundedNumberFieldOptions): BoundedNumberField {
  const display = (n: number) =>
    emptyValue !== undefined && n === emptyValue ? '' : String(n).padStart(pad ?? 0, '0')
  const [text, setText] = useState(display(value))
  const [syncedValue, setSyncedValue] = useState(value)

  const parse = (raw: string) => {
    const blank = raw.trim() === ''
    if (blank && emptyValue !== undefined) return { parsed: emptyValue, valid: true }
    const parsed = blank ? NaN : Number(raw)
    const whole = !integer || Number.isInteger(parsed)
    return { parsed, valid: Number.isFinite(parsed) && whole && parsed >= min && parsed <= max }
  }

  if (value !== syncedValue) {
    setSyncedValue(value)
    if (parse(text).parsed !== value) setText(display(value))
  }

  const { parsed, valid: isValid } = parse(text)

  const commit = () => {
    if (isValid) {
      onChange(parsed)
      setText(display(parsed))
      return
    }
    const rounded = integer ? Math.round(parsed) : parsed
    const clamped = Number.isFinite(parsed) ? Math.min(max, Math.max(min, rounded)) : value
    onChange(clamped)
    setText(display(clamped))
  }

  const onTextChange = (next: string) => {
    setText(next)
    if (!live) return
    const result = parse(next)
    if (result.valid && result.parsed !== value) onChange(result.parsed)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commit()
  }

  return {
    text,
    isValid,
    errorMessage: isValid
      ? null
      : `Enter a ${integer ? 'whole number' : 'value'} between ${min} and ${max}`,
    onTextChange,
    onBlur: commit,
    onKeyDown,
  }
}
