'use client'

import React, { useState } from 'react'
import { ThumbsUp, ThumbsDown } from 'lucide-react'

import { isFeedbackEnabled, submitFeedback } from '@/lib/feedbackClient'

interface FeedbackWidgetProps {
  sourceUrl?: string
  className?: string
  /** 'rate' (default): thumbs + optional comment. 'comment-only': no rating, just a comment box. */
  mode?: 'rate' | 'comment-only'
}

type Stage = 'idle' | 'rated' | 'commenting' | 'done'

const THUMB_CLASSES = [
  'inline-flex min-h-[44px] min-w-[44px] items-center justify-center border-2 border-ink',
  'font-mono text-[10px] font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone',
  'dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink',
].join(' ')
const THUMB_SELECTED_CLASSES = 'bg-lime text-ink dark:bg-lime dark:text-ink'
const COMMENT_TOGGLE_CLASSES = [
  'font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted underline',
  'hover:text-ink dark:hover:text-bone',
].join(' ')
const LABEL_CLASSES = 'font-mono text-[10px] uppercase tracking-widest text-fg-muted'

const IdleRow: React.FC<{ onRate: (value: -1 | 1) => void }> = ({ onRate }) => (
  <>
    <span className={LABEL_CLASSES}>Rate this workout</span>
    <button
      type="button"
      aria-label="Rate this workout up"
      onClick={() => onRate(1)}
      className={THUMB_CLASSES}
    >
      <ThumbsUp className="h-4 w-4" aria-hidden="true" />
    </button>
    <button
      type="button"
      aria-label="Rate this workout down"
      onClick={() => onRate(-1)}
      className={THUMB_CLASSES}
    >
      <ThumbsDown className="h-4 w-4" aria-hidden="true" />
    </button>
  </>
)

const RatedThumb: React.FC<{ rating: -1 | 1 | null }> = ({ rating }) => (
  <span className={`${THUMB_CLASSES} ${THUMB_SELECTED_CLASSES}`}>
    {rating === 1 ? (
      <ThumbsUp className="h-4 w-4" aria-hidden="true" />
    ) : (
      <ThumbsDown className="h-4 w-4" aria-hidden="true" />
    )}
  </span>
)

const CommentBox: React.FC<{
  comment: string
  onChangeComment: (value: string) => void
  onSend: () => void
  sendDisabled: boolean
}> = ({ comment, onChangeComment, onSend, sendDisabled }) => (
  <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
    <textarea
      value={comment}
      onChange={(e) => onChangeComment(e.target.value)}
      maxLength={2000}
      placeholder="Tell us more…"
      aria-label="Feedback comment"
      className="h-10 min-h-[44px] flex-1 border-2 border-ink bg-bone px-2 text-sm text-fg dark:border-bone dark:bg-ink-2"
    />
    <button
      type="button"
      onClick={onSend}
      disabled={sendDisabled || comment.trim().length === 0}
      className={`${THUMB_CLASSES} px-3`}
    >
      Send
    </button>
  </div>
)

const CommentOnlyBody: React.FC<{
  stage: Stage
  comment: string
  onChangeComment: (value: string) => void
  onSend: () => void
  sendDisabled: boolean
}> = ({ stage, comment, onChangeComment, onSend, sendDisabled }) => (
  <>
    {stage === 'commenting' && (
      <CommentBox
        comment={comment}
        onChangeComment={onChangeComment}
        onSend={onSend}
        sendDisabled={sendDisabled}
      />
    )}
    {stage === 'done' && <span className={LABEL_CLASSES}>Sent — thanks!</span>}
  </>
)

const RateModeBody: React.FC<{
  stage: Stage
  rating: -1 | 1 | null
  onRate: (value: -1 | 1) => void
  onStartComment: () => void
  comment: string
  onChangeComment: (value: string) => void
  onSend: () => void
  sendDisabled: boolean
}> = ({
  stage,
  rating,
  onRate,
  onStartComment,
  comment,
  onChangeComment,
  onSend,
  sendDisabled,
}) => (
  <>
    {stage === 'idle' && <IdleRow onRate={onRate} />}

    {stage !== 'idle' && (
      <>
        <RatedThumb rating={rating} />
        {stage === 'rated' && (
          <>
            <span className={LABEL_CLASSES}>Thanks!</span>
            <button type="button" onClick={onStartComment} className={COMMENT_TOGGLE_CLASSES}>
              Add a comment
            </button>
          </>
        )}
        {stage === 'commenting' && (
          <CommentBox
            comment={comment}
            onChangeComment={onChangeComment}
            onSend={onSend}
            sendDisabled={sendDisabled}
          />
        )}
        {stage === 'done' && <span className={LABEL_CLASSES}>Sent — thanks!</span>}
      </>
    )}
  </>
)

export const FeedbackWidget: React.FC<FeedbackWidgetProps> = ({
  sourceUrl,
  className,
  mode = 'rate',
}) => {
  const [stage, setStage] = useState<Stage>(mode === 'comment-only' ? 'commenting' : 'idle')
  const [rating, setRating] = useState<-1 | 1 | null>(null)
  const [comment, setComment] = useState('')
  const [sendDisabled, setSendDisabled] = useState(false)

  if (!isFeedbackEnabled()) return null

  const resolvedSourceUrl =
    sourceUrl ?? (typeof window !== 'undefined' ? window.location.href : undefined)

  const handleRate = (value: -1 | 1) => {
    setRating(value)
    setStage('rated')
    void submitFeedback({ rating: value, sourceUrl: resolvedSourceUrl })
  }

  const handleSendComment = async () => {
    setSendDisabled(true)
    const ok = await submitFeedback({ body: comment, sourceUrl: resolvedSourceUrl })
    if (!ok) {
      setSendDisabled(false)
      return
    }
    setStage('done')
  }

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className ?? ''}`}>
      {mode === 'comment-only' ? (
        <CommentOnlyBody
          stage={stage}
          comment={comment}
          onChangeComment={setComment}
          onSend={() => void handleSendComment()}
          sendDisabled={sendDisabled}
        />
      ) : (
        <RateModeBody
          stage={stage}
          rating={rating}
          onRate={handleRate}
          onStartComment={() => setStage('commenting')}
          comment={comment}
          onChangeComment={setComment}
          onSend={() => void handleSendComment()}
          sendDisabled={sendDisabled}
        />
      )}
    </div>
  )
}
