'use client'

import { Fragment, useEffect, useId, useRef, useState } from 'react'

import {
  COMMENT_TOGGLE_CLASSES,
  LABEL_CLASSES,
  PROMPT_MIN_HEIGHT,
  PROMPT_SLOT_CLASSES,
} from '@/components/feedbackStyles'
import { chipClass } from '@/components/ui/choice-chips'
import { isFeedbackEnabled, submitFeedback } from '@/lib/feedbackClient'
import {
  canPrompt,
  promptSeedKey,
  recordDismiss,
  recordReply,
  recordShown,
} from '@/lib/feedbackPrompts'
import { cn } from '@/lib/utils'

type Difficulty = 'easy' | 'right' | 'hard'
type Stage = 'idle' | 'sending' | 'sent' | 'failed' | 'skipped'

interface DifficultyPromptProps {
  generatorId: string
  seed: string | number | null
  sourceUrl?: string
}

const OPTIONS: [Difficulty, string][] = [
  ['easy', 'Too easy'],
  ['right', 'About right'],
  ['hard', 'Too hard'],
]

const CHIP = 'w-full px-1 text-[11px]'

const focusIfFree = (el: HTMLElement | null) => {
  if (!el) return
  const active = document.activeElement
  if (
    !active ||
    active === document.body ||
    el.closest('[data-difficulty-prompt]')?.contains(active)
  )
    el.focus()
}

export default function DifficultyPrompt({ generatorId, seed, sourceUrl }: DifficultyPromptProps) {
  const labelId = useId()
  const seedKey = promptSeedKey(generatorId, seed)
  const [eligible] = useState(() => isFeedbackEnabled() && canPrompt('difficulty', seedKey))
  const [stage, setStage] = useState<Stage>('idle')
  const [picked, setPicked] = useState<Difficulty | null>(null)
  const [retrying, setRetrying] = useState(false)
  const [failures, setFailures] = useState(0)
  const sendingRef = useRef(false)

  useEffect(() => {
    if (eligible) recordShown('difficulty', seedKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!eligible) return null

  const send = async (difficulty: Difficulty, isRetry = false) => {
    if (sendingRef.current) return
    sendingRef.current = true
    setPicked(difficulty)
    setRetrying(isRetry)
    setStage('sending')
    const ok = await submitFeedback({ generatorId, trigger: 'completed', difficulty, sourceUrl })
    sendingRef.current = false
    if (ok) recordReply('difficulty')
    else setFailures((n) => n + 1)
    setStage(ok ? 'sent' : 'failed')
  }

  const skip = () => {
    if (sendingRef.current) return
    recordDismiss('difficulty')
    setStage('skipped')
  }

  const sending = stage === 'sending'
  const sendingStatus = (
    <span role="status" className="sr-only">
      {sending ? 'Sending' : ''}
    </span>
  )

  let body
  if (stage === 'sent' || stage === 'skipped') {
    body = (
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
  } else if (stage === 'failed' || (sending && retrying)) {
    body = (
      <Fragment key="failed">
        <div className="flex min-h-[44px] flex-wrap items-center gap-2">
          <span key={failures} role="alert" className={LABEL_CLASSES}>
            Couldn’t send.
          </span>
          <button
            type="button"
            ref={focusIfFree}
            aria-disabled={sending || undefined}
            onClick={() => picked && void send(picked, true)}
            className={chipClass(sending)}
          >
            {sending ? 'Sending…' : 'Retry'}
          </button>
          {sendingStatus}
        </div>
      </Fragment>
    )
  } else {
    body = (
      <div key="idle" className="grid grid-cols-[1fr_auto] gap-x-2">
        <span id={labelId} className={cn(LABEL_CLASSES, 'col-start-1 row-start-1 self-center')}>
          How was the difficulty?
        </span>
        <div
          role="group"
          aria-labelledby={labelId}
          className="col-span-2 row-start-2 mt-2 grid grid-cols-3 gap-2"
        >
          {OPTIONS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-disabled={sending || undefined}
              onClick={() => void send(value)}
              className={cn(chipClass(sending && picked === value), CHIP)}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-disabled={sending || undefined}
          onClick={skip}
          className={cn(COMMENT_TOGGLE_CLASSES, 'col-start-2 row-start-1 justify-self-end')}
        >
          Not now
        </button>
        {sendingStatus}
      </div>
    )
  }

  return (
    <div data-difficulty-prompt className={PROMPT_SLOT_CLASSES}>
      <div className={PROMPT_MIN_HEIGHT}>{body}</div>
    </div>
  )
}
