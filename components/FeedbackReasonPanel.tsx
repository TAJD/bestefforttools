'use client'

import React, { useEffect, useRef } from 'react'

import { chipClass } from '@/components/ui/choice-chips'
import { LABEL_CLASSES } from '@/components/feedbackStyles'
import { cn } from '@/lib/utils'

export const FEEDBACK_REASONS = [
  { value: 'too-hard', label: 'Too hard' },
  { value: 'too-easy', label: 'Too easy' },
  { value: 'too-long', label: 'Too long' },
  { value: 'wrong-equipment', label: 'Wrong kit' },
  { value: 'cant-do-movement', label: "Can't do a move" },
  { value: 'confusing', label: 'Confusing' },
  { value: 'other', label: 'Other' },
] as const

const FeedbackReasonPanel: React.FC<{
  reasons: readonly string[]
  onToggle: (value: string) => void
  children: React.ReactNode
}> = ({ reasons, onToggle, children }) => {
  const rootRef = useRef<HTMLDivElement>(null)
  const fieldsetRef = useRef<HTMLFieldSetElement>(null)
  useEffect(() => {
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    rootRef.current?.scrollIntoView?.({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
    fieldsetRef.current?.querySelector('button')?.focus({ preventScroll: true })
  }, [])
  return (
    <div ref={rootRef} className="flex w-full flex-col gap-3">
      <fieldset ref={fieldsetRef} className="m-0 min-w-0 border-0 p-0">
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
                className={cn(chipClass(selected), 'px-2 text-[10px]')}
              >
                {label}
              </button>
            )
          })}
        </div>
      </fieldset>
      {children}
    </div>
  )
}

export default FeedbackReasonPanel
