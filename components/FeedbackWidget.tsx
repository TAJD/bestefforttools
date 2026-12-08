'use client'

import React, { Suspense, lazy, useState } from 'react'
import { ThumbsUp, ThumbsDown } from 'lucide-react'

import {
  COMMENT_TOGGLE_CLASSES,
  LABEL_CLASSES,
  THUMB_CLASSES,
  THUMB_SELECTED_CLASSES,
} from '@/components/feedbackStyles'
import { isFeedbackEnabled, submitFeedback, type FeedbackTrigger } from '@/lib/feedbackClient'

import { FeedbackCommentPanel } from '@/components/FeedbackCommentPanel'

const ReasonPanel = lazy(() => import('@/components/FeedbackReasonPanel'))

class ChunkBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { failed: boolean }
> {
  state = { failed: false }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

interface FeedbackWidgetProps {
  /** Stable id of the generator/page; ends up in the body prefix as [gen:<id>]. */
  generatorId: string
  trigger?: FeedbackTrigger
  label?: string
  sourceUrl?: string
  className?: string
  /** 'rate' (default): thumbs + optional comment. 'comment-only': no rating, just a comment box. */
  mode?: 'rate' | 'comment-only'
}

type Stage = 'idle' | 'rated' | 'reasons' | 'commenting' | 'done'

const DEFAULT_LABEL = 'Rate this workout'

const IdleRow: React.FC<{ label: string; onRate: (value: -1 | 1) => void }> = ({
  label,
  onRate,
}) => (
  <>
    <span className={LABEL_CLASSES}>{label}</span>
    <button
      type="button"
      aria-label={`${label} up`}
      onClick={() => onRate(1)}
      className={THUMB_CLASSES}
    >
      <ThumbsUp className="h-4 w-4" aria-hidden="true" />
    </button>
    <button
      type="button"
      aria-label={`${label} down`}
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

const Thanks: React.FC<{ children: string }> = ({ children }) => (
  <span role="status" className={LABEL_CLASSES}>
    {children}
  </span>
)

export const FeedbackWidget: React.FC<FeedbackWidgetProps> = ({
  generatorId,
  trigger,
  label = DEFAULT_LABEL,
  sourceUrl,
  className,
  mode = 'rate',
}) => {
  const [stage, setStage] = useState<Stage>(mode === 'comment-only' ? 'commenting' : 'idle')
  const [rating, setRating] = useState<-1 | 1 | null>(null)
  const [reasons, setReasons] = useState<string[]>([])
  const [comment, setComment] = useState('')
  const [userOpenedComment, setUserOpenedComment] = useState(false)
  const [sendDisabled, setSendDisabled] = useState(false)
  const [failed, setFailed] = useState<'rating' | 'comment' | null>(null)

  if (!isFeedbackEnabled()) return null

  const resolvedSourceUrl =
    sourceUrl ?? (typeof window !== 'undefined' ? window.location.href : undefined)

  const handleRate = async (value: -1 | 1) => {
    setRating(value)
    setFailed(null)
    const ok = await submitFeedback({
      rating: value,
      sourceUrl: resolvedSourceUrl,
      generatorId,
      trigger,
    })
    if (!ok) {
      setFailed('rating')
      return
    }
    setStage(value === -1 ? 'reasons' : 'rated')
  }

  const handleSendComment = async () => {
    setSendDisabled(true)
    setFailed(null)
    const ok = await submitFeedback({
      body: comment.trim(),
      sourceUrl: resolvedSourceUrl,
      generatorId,
      trigger,
      reasons,
    })
    setSendDisabled(false)
    if (!ok) {
      setFailed('comment')
      return
    }
    setStage('done')
  }

  const handleRetry = () => {
    if (failed === 'rating' && rating !== null) void handleRate(rating)
    else void handleSendComment()
  }

  const openComment = () => {
    setUserOpenedComment(true)
    setStage('commenting')
  }

  const toggleReason = (value: string) =>
    setReasons((prev) =>
      prev.includes(value) ? prev.filter((r) => r !== value) : [...prev, value]
    )

  const commentPanel = (
    <FeedbackCommentPanel
      comment={comment}
      onChangeComment={setComment}
      onSend={() => void handleSendComment()}
      canSend={!sendDisabled && (comment.trim().length > 0 || reasons.length > 0)}
      placeholder={rating === 1 ? 'What worked?' : 'Tell us more…'}
      autoFocus={userOpenedComment}
    />
  )

  const sent = <Thanks>Sent — thanks!</Thanks>

  return (
    <div className={`flex flex-wrap items-center gap-2 ${className ?? ''}`}>
      {mode === 'comment-only' ? (
        <>
          {stage === 'commenting' && commentPanel}
          {stage === 'done' && sent}
        </>
      ) : (
        <>
          {stage === 'idle' && <IdleRow label={label} onRate={(value) => void handleRate(value)} />}
          {stage !== 'idle' && <RatedThumb rating={rating} />}
          {stage === 'rated' && (
            <>
              <Thanks>Thanks!</Thanks>
              <button
                type="button"
                ref={(el) => el?.focus()}
                onClick={openComment}
                className={COMMENT_TOGGLE_CLASSES}
              >
                What worked?
              </button>
            </>
          )}
          {stage === 'reasons' && (
            <>
              <Thanks>Thanks!</Thanks>
              <ChunkBoundary
                fallback={
                  <button type="button" onClick={openComment} className={COMMENT_TOGGLE_CLASSES}>
                    Add a comment
                  </button>
                }
              >
                <Suspense fallback={null}>
                  <ReasonPanel reasons={reasons} onToggle={toggleReason} onContinue={openComment} />
                </Suspense>
              </ChunkBoundary>
            </>
          )}
          {stage === 'commenting' && commentPanel}
          {stage === 'done' && sent}
        </>
      )}
      {failed && (
        <div role="alert" className="flex items-center gap-2">
          <span className={LABEL_CLASSES}>Couldn’t send.</span>
          <button
            type="button"
            onClick={handleRetry}
            disabled={sendDisabled}
            className={`${THUMB_CLASSES} px-3`}
          >
            Retry
          </button>
        </div>
      )}
    </div>
  )
}
