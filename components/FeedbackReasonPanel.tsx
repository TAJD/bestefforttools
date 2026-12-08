'use client'

import React, { useEffect, useRef } from 'react'

import { chipClass } from '@/components/ui/choice-chips'
import { LABEL_CLASSES, THUMB_CLASSES } from '@/components/feedbackStyles'

export const FEEDBACK_REASONS = [
  { value: 'too-hard', label: 'Too hard' },
  { value: 'too-easy', label: 'Too easy' },
  { value: 'too-long', label: 'Too long' },
  { value: 'wrong-equipment', label: 'Wrong equipment' },
  { value: 'cant-do-movement', label: "Movement I can't do" },
  { value: 'confusing', label: 'Confusing' },
  { value: 'other', label: 'Other' },
] as const

const FeedbackReasonPanel: React.FC<{
  reasons: readonly string[]
  onToggle: (value: string) => void
  onContinue: () => void
}> = ({ reasons, onToggle, onContinue }) => {
  const ref = useRef<HTMLFieldSetElement>(null)
  useEffect(() => {
    ref.current?.querySelector('button')?.focus()
  }, [])
  return (
    <div className="flex w-full flex-col gap-3">
      <fieldset ref={ref} className="m-0 min-w-0 border-0 p-0">
        <legend className={`${LABEL_CLASSES} mb-2`}>What went wrong?</legend>
        <div className="flex flex-wrap gap-2">
          {FEEDBACK_REASONS.map(({ value, label }) => {
            const selected = reasons.includes(value)
            return (
              <button
                key={value}
                type="button"
                aria-pressed={selected}
                onClick={() => onToggle(value)}
                className={chipClass(selected)}
              >
                {label}
              </button>
            )
          })}
        </div>
      </fieldset>
      <button type="button" onClick={onContinue} className={`${THUMB_CLASSES} self-start px-3`}>
        Continue
      </button>
    </div>
  )
}

export default FeedbackReasonPanel
