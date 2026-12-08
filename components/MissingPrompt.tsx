'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { FeedbackCommentPanel } from '@/components/FeedbackCommentPanel'
import {
  COMMENT_TOGGLE_CLASSES,
  LABEL_CLASSES,
  PROMPT_CARD_CLASSES,
  PROMPT_INNER_HEIGHT,
} from '@/components/feedbackStyles'
import { chipClass } from '@/components/ui/choice-chips'
import { stripQuery, submitFeedback } from '@/lib/feedbackClient'
import { recordDismiss, recordReply, recordShown } from '@/lib/feedbackPrompts'
import { cn } from '@/lib/utils'

type Stage = 'idle' | 'sending' | 'sent' | 'failed' | 'skipped'

export default function MissingPrompt({ pageId }: { pageId: 'updates' | 'history' }) {
  const labelId = useId()
  const [stage, setStage] = useState<Stage>('idle')
  const [text, setText] = useState('')
  const [failures, setFailures] = useState(0)
  const sectionRef = useRef<HTMLElement>(null)
  const doneRef = useRef<HTMLDivElement>(null)
  const retryRef = useRef<HTMLButtonElement>(null)
  const sendingRef = useRef(false)
  const shownRef = useRef(false)
  const skippedRef = useRef(false)
  const focusOkRef = useRef(false)

  const markShown = () => {
    if (shownRef.current) return
    shownRef.current = true
    recordShown('missing', undefined)
  }

  useEffect(() => {
    const el = sectionRef.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      markShown()
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.49)) {
          markShown()
          observer.disconnect()
        }
      },
      { threshold: [0.5, 1] }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    if (!focusOkRef.current) return
    if (stage === 'sent' || stage === 'skipped') doneRef.current?.focus({ preventScroll: true })
    else if (stage === 'failed') retryRef.current?.focus({ preventScroll: true })
  }, [stage, failures])

  const body = text.trim()
  const sending = stage === 'sending'
  const done = stage === 'sent' || stage === 'skipped'
  const failed = stage === 'failed' || (sending && failures > 0)

  const insidePrompt = () => !!sectionRef.current?.contains(document.activeElement)

  const send = async () => {
    if (sendingRef.current || !body) return
    sendingRef.current = true
    setStage('sending')
    const ok = await submitFeedback({
      generatorId: pageId,
      trigger: 'page',
      type: 'missing',
      body,
      sourceUrl: stripQuery(window.location.href),
    })
    sendingRef.current = false
    if (ok) recordReply('missing')
    if (skippedRef.current) return
    focusOkRef.current = insidePrompt()
    markShown()
    if (!ok) setFailures((n) => n + 1)
    setStage(ok ? 'sent' : 'failed')
  }

  const skip = () => {
    skippedRef.current = true
    focusOkRef.current = insidePrompt()
    markShown()
    recordDismiss('missing')
    setStage('skipped')
  }

  const message = sending
    ? 'Sending'
    : stage === 'sent'
      ? 'Thanks, noted.'
      : done
        ? 'No problem.'
        : ''

  return (
    <section
      ref={sectionRef}
      data-missing-prompt
      aria-labelledby={labelId}
      className={PROMPT_CARD_CLASSES}
    >
      <span id={labelId} className="sr-only">
        {"What's missing?"}
      </span>
      <div className={PROMPT_INNER_HEIGHT}>
        <span role="status" className="sr-only">
          {message}
        </span>
        {done ? (
          <div
            data-missing-done
            tabIndex={-1}
            ref={doneRef}
            className={cn(PROMPT_INNER_HEIGHT, 'flex items-center outline-none')}
          >
            <span aria-hidden="true" className={LABEL_CLASSES}>
              {message}
            </span>
          </div>
        ) : (
          <>
            <div className="flex min-h-[80px] flex-wrap items-center justify-between gap-x-2">
              {failed ? (
                <>
                  <span key={failures} role="alert" className={cn(LABEL_CLASSES, 'w-full')}>
                    Couldn’t send. Your note is still here.
                  </span>
                  <button
                    type="button"
                    ref={retryRef}
                    aria-disabled={sending || !body || undefined}
                    onClick={() => void send()}
                    className={cn(chipClass(sending), 'aria-disabled:opacity-50')}
                  >
                    {sending ? 'Sending…' : 'Retry'}
                  </button>
                </>
              ) : (
                <span aria-hidden="true" className={LABEL_CLASSES}>
                  {"What's missing?"}
                </span>
              )}
              <button type="button" onClick={skip} className={COMMENT_TOGGLE_CLASSES}>
                Not now
              </button>
            </div>
            <FeedbackCommentPanel
              comment={text}
              onChangeComment={setText}
              onSend={() => void send()}
              canSend={!!body && !sending}
              placeholder="A tool, option or workout you'd like next"
              ariaLabel="What's missing?"
              autoFocus={false}
            />
          </>
        )}
      </div>
    </section>
  )
}
