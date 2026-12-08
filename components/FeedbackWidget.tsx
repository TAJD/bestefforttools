'use client'

import React, { Suspense, lazy, useRef, useState } from 'react'
import { ThumbsUp, ThumbsDown } from 'lucide-react'

import {
  COMMENT_TOGGLE_CLASSES,
  LABEL_CLASSES,
  THUMB_CLASSES,
  THUMB_SELECTED_CLASSES,
} from '@/components/feedbackStyles'
import {
  isFeedbackEnabled,
  stripQuery,
  submitFeedback,
  type FeedbackTrigger,
} from '@/lib/feedbackClient'

import { ChunkBoundary } from '@/components/ChunkBoundary'
import { Link } from '@/components/Link'
import { FeedbackCommentPanel } from '@/components/FeedbackCommentPanel'

const ReasonPanel = lazy(() => import('@/components/FeedbackReasonPanel'))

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

const focusOnMount = (el: HTMLElement | null) => el?.focus()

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
  const [sending, setSending] = useState(false)
  const sendingRef = useRef(false)
  const [failed, setFailed] = useState<'rating' | 'comment' | null>(null)

  if (!isFeedbackEnabled()) return null

  const resolvedSourceUrl =
    sourceUrl ?? (typeof window !== 'undefined' ? stripQuery(window.location.href) : undefined)

  const send = async (input: Parameters<typeof submitFeedback>[0]) => {
    sendingRef.current = true
    setSending(true)
    const ok = await submitFeedback({
      sourceUrl: resolvedSourceUrl,
      generatorId,
      trigger,
      ...input,
    })
    sendingRef.current = false
    setSending(false)
    if (ok) setFailed(null)
    return ok
  }

  const handleRate = async (value: -1 | 1) => {
    if (sendingRef.current) return
    setRating(value)
    if (value === -1) void import('@/components/FeedbackReasonPanel').catch(() => {})
    const ok = await send({ rating: value })
    if (!ok) {
      setFailed('rating')
      return
    }
    setStage(value === -1 ? 'reasons' : 'rated')
  }

  const handleSendComment = async () => {
    if (sendingRef.current) return
    const ok = await send({ body: comment.trim(), reasons })
    if (!ok) {
      setFailed('comment')
      return
    }
    setStage('done')
  }

  const handleRetry = () => {
    if (sending) return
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

  const renderCommentPanel = (autoFocus: boolean) => (
    <FeedbackCommentPanel
      comment={comment}
      onChangeComment={setComment}
      onSend={() => void handleSendComment()}
      canSend={!sending && (comment.trim().length > 0 || reasons.length > 0)}
      placeholder={rating === 1 ? 'What worked?' : 'Tell us more…'}
      autoFocus={autoFocus}
    />
  )
  const commentPanel = renderCommentPanel(userOpenedComment)

  const sent = (
    <>
      <span
        role="status"
        tabIndex={-1}
        ref={focusOnMount}
        className={`${LABEL_CLASSES} outline-none`}
      >
        Sent — thanks!
      </span>
      <Link
        href="/updates"
        target="_blank"
        rel="noopener noreferrer"
        className={COMMENT_TOGGLE_CLASSES}
      >
        See what&apos;s new <span aria-hidden="true">→</span>
        <span className="sr-only"> (opens in new tab)</span>
      </Link>
    </>
  )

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
                ref={focusOnMount}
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
              <ChunkBoundary fallback={renderCommentPanel(true)}>
                <Suspense
                  fallback={<span tabIndex={-1} ref={focusOnMount} className="outline-none" />}
                >
                  <ReasonPanel reasons={reasons} onToggle={toggleReason}>
                    {renderCommentPanel(false)}
                  </ReasonPanel>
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
            aria-disabled={sending}
            onClick={handleRetry}
            className={`${THUMB_CLASSES} px-3 aria-disabled:opacity-50`}
          >
            {sending ? 'Sending…' : 'Retry'}
          </button>
        </div>
      )}
    </div>
  )
}
