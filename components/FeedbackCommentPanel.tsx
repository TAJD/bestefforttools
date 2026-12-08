'use client'

import React, { useEffect, useRef } from 'react'

import { THUMB_CLASSES } from '@/components/feedbackStyles'
import { revealNearest } from '@/lib/revealNearest'

export const FeedbackCommentPanel: React.FC<{
  comment: string
  onChangeComment: (value: string) => void
  onSend: () => void
  canSend: boolean
  placeholder: string
  autoFocus: boolean
  ariaLabel?: string
}> = ({
  comment,
  onChangeComment,
  onSend,
  canSend,
  placeholder,
  autoFocus,
  ariaLabel = 'Feedback comment',
}) => {
  const ref = useRef<HTMLTextAreaElement>(null)
  const rowRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!autoFocus) return
    ref.current?.focus({ preventScroll: true })
    return revealNearest(rowRef.current)
  }, [autoFocus])
  return (
    <div ref={rowRef} className="flex w-full flex-row items-center gap-2">
      <textarea
        ref={ref}
        value={comment}
        onChange={(e) => onChangeComment(e.target.value)}
        maxLength={2000}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="h-10 min-h-[44px] min-w-0 flex-1 border-2 border-ink bg-bone px-2 text-sm text-fg dark:border-bone dark:bg-ink-2"
      />
      <button
        type="button"
        aria-disabled={!canSend}
        onClick={() => {
          if (canSend) onSend()
        }}
        className={`${THUMB_CLASSES} shrink-0 px-3 aria-disabled:opacity-50`}
      >
        Send
      </button>
    </div>
  )
}
