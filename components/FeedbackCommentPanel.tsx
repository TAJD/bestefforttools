'use client'

import React, { useEffect, useRef } from 'react'

import { THUMB_CLASSES } from '@/components/feedbackStyles'

export const FeedbackCommentPanel: React.FC<{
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
