'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { FeedbackCommentPanel } from '@/components/FeedbackCommentPanel'
import {
  COMMENT_TOGGLE_CLASSES,
  LABEL_CLASSES,
  PROMPT_MIN_HEIGHT,
} from '@/components/feedbackStyles'
import { chipClass } from '@/components/ui/choice-chips'
import { stripQuery, submitFeedback } from '@/lib/feedbackClient'
import { recordDismiss, recordReply, recordShown } from '@/lib/feedbackPrompts'
import { cn } from '@/lib/utils'

type Stage = 'idle' | 'sending' | 'sent' | 'failed' | 'skipped'

const focusIfFree = (el: HTMLElement | null) => {
  if (!el) return
  const active = document.activeElement
  if (!active || active === document.body || el.closest('[data-missing-prompt]')?.contains(active))
    el.focus()
}

export default function MissingPrompt({ pageId }: { pageId: 'updates' | 'history' }) {
  const labelId = useId()
  const [stage, setStage] = useState<Stage>('idle')
  const [text, setText] = useState('')
  const [failures, setFailures] = useState(0)
  const sendingRef = useRef(false)

  useEffect(() => {
    recordShown('missing', undefined)
  }, [])

  const body = text.trim()
  const sending = stage === 'sending'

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
    else setFailures((n) => n + 1)
    setStage(ok ? 'sent' : 'failed')
  }

  const skip = () => {
    if (sendingRef.current) return
    recordDismiss('missing')
    setStage('skipped')
  }

  let content
  if (stage === 'sent' || stage === 'skipped') {
    content = (
      <div className="flex min-h-[44px] items-center">
        <span
          role="status"
          tabIndex={-1}
          ref={focusIfFree}
          className={cn(LABEL_CLASSES, 'outline-none')}
        >
          {stage === 'sent' ? 'Thanks, noted.' : 'No problem.'}
        </span>
      </div>
    )
  } else {
    const failed = stage === 'failed' || (sending && failures > 0)
    content = (
      <>
        <div className="flex min-h-[44px] items-center justify-between gap-2">
          {failed ? (
            <>
              <span key={failures} role="alert" className={LABEL_CLASSES}>
                Couldn’t send. Your note is still here.
              </span>
              <button
                type="button"
                ref={focusIfFree}
                aria-disabled={sending || undefined}
                onClick={() => void send()}
                className={chipClass(sending)}
              >
                {sending ? 'Sending…' : 'Retry'}
              </button>
            </>
          ) : (
            <>
              <span id={labelId} className={LABEL_CLASSES}>
                {"What's missing?"}
              </span>
              <button
                type="button"
                aria-disabled={sending || undefined}
                onClick={skip}
                className={COMMENT_TOGGLE_CLASSES}
              >
                Not now
              </button>
            </>
          )}
        </div>
        <div className="mt-2">
          <FeedbackCommentPanel
            comment={text}
            onChangeComment={setText}
            onSend={() => void send()}
            canSend={!!body && !sending}
            placeholder="A tool, option or workout you'd like next"
            ariaLabel="What's missing?"
            autoFocus={false}
          />
        </div>
        <span role="status" className="sr-only">
          {sending ? 'Sending' : ''}
        </span>
      </>
    )
  }

  return (
    <section data-missing-prompt aria-labelledby={labelId}>
      <div className={PROMPT_MIN_HEIGHT}>{content}</div>
    </section>
  )
}
