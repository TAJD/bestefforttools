import { useState, type KeyboardEvent } from 'react'

interface UseBoundedNumberFieldOptions {
  value: number
  onChange: (next: number) => void
  min: number
  max: number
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
}: UseBoundedNumberFieldOptions): BoundedNumberField {
  const [text, setText] = useState(String(value))
  const [syncedValue, setSyncedValue] = useState(value)

  if (value !== syncedValue) {
    setSyncedValue(value)
    if (Number(text) !== value) setText(String(value))
  }

  const parsed = text.trim() === '' ? NaN : Number(text)
  const isValid = Number.isFinite(parsed) && parsed >= min && parsed <= max

  const commit = () => {
    if (isValid) {
      onChange(parsed)
      setText(String(parsed))
      return
    }
    const clamped = Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : value
    onChange(clamped)
    setText(String(clamped))
  }

  const onKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') commit()
  }

  return {
    text,
    isValid,
    errorMessage: isValid ? null : `Enter a value between ${min} and ${max}`,
    onTextChange: setText,
    onBlur: commit,
    onKeyDown,
  }
}
