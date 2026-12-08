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

export const ReasonPanel: React.FC<{
  reasons: readonly string[]
  onToggle: (value: string) => void
  onContinue: () => void
}> = ({ reasons, onToggle, onContinue }) => (
  <div className="flex w-full flex-col gap-3">
    <fieldset className="m-0 min-w-0 border-0 p-0">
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

export const CommentPanel: React.FC<{
  comment: string
  onChangeComment: (value: string) => void
  onSend: () => void
  canSend: boolean
  placeholder: string
  autoFocus: boolean
}> = ({ comment, onChangeComment, onSend, canSend, placeholder, autoFocus }) => {
  const ref = useRef<HTMLTextAreaElement>(null)
  useEffect(() => {
    if (autoFocus) ref.current?.focus()
  }, [autoFocus])
  return (
    <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
      <textarea
        ref={ref}
        value={comment}
        onChange={(e) => onChangeComment(e.target.value)}
        maxLength={2000}
        placeholder={placeholder}
        aria-label="Feedback comment"
        className="h-10 min-h-[44px] flex-1 border-2 border-ink bg-bone px-2 text-sm text-fg dark:border-bone dark:bg-ink-2"
      />
      <button
        type="button"
        onClick={onSend}
        disabled={!canSend}
        className={`${THUMB_CLASSES} px-3`}
      >
        Send
      </button>
    </div>
  )
}
