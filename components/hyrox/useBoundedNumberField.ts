import { useState } from 'react'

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
}

export function useBoundedNumberField({
  value,
  onChange,
  min,
  max,
}: UseBoundedNumberFieldOptions): BoundedNumberField {
  const [text, setText] = useState(String(value))

  const parsed = text.trim() === '' ? NaN : Number(text)
  const isValid = Number.isFinite(parsed) && parsed >= min && parsed <= max

  const onBlur = () => {
    if (isValid) {
      onChange(parsed)
      setText(String(parsed))
      return
    }
    const clamped = Number.isFinite(parsed) ? Math.min(max, Math.max(min, parsed)) : value
    onChange(clamped)
    setText(String(clamped))
  }

  return {
    text,
    isValid,
    errorMessage: isValid ? null : `Enter a value between ${min} and ${max}`,
    onTextChange: setText,
    onBlur,
  }
}
