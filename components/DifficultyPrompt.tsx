'use client'

import { useEffect, useId, useRef, useState } from 'react'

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

const ROW = cn('flex flex-wrap items-center gap-2', PROMPT_MIN_HEIGHT)
const focusOnMount = (el: HTMLElement | null) => el?.focus()

export default function DifficultyPrompt({ generatorId, seed, sourceUrl }: DifficultyPromptProps) {
  const labelId = useId()
  const seedKey = promptSeedKey(generatorId, seed)
  const [eligible] = useState(() => isFeedbackEnabled() && canPrompt('difficulty', seedKey))
  const [stage, setStage] = useState<Stage>('idle')
  const [picked, setPicked] = useState<Difficulty | null>(null)
  const [retrying, setRetrying] = useState(false)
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
      <span
        role="status"
        tabIndex={-1}
        ref={focusOnMount}
        className={cn(LABEL_CLASSES, 'outline-none')}
      >
        {stage === 'sent' ? 'Thanks, noted.' : 'No problem.'}
      </span>
    )
  } else if (stage === 'failed' || (sending && retrying)) {
    body = (
      <>
        <span role="alert" className={LABEL_CLASSES}>
          Couldn’t send.
        </span>
        <button
          type="button"
          ref={focusOnMount}
          aria-disabled={sending || undefined}
          onClick={() => picked && void send(picked, true)}
          className={chipClass(false)}
        >
          Retry
        </button>
        {sendingStatus}
      </>
    )
  } else {
    body = (
      <>
        <span id={labelId} className={LABEL_CLASSES}>
          How was the difficulty?
        </span>
        <div role="group" aria-labelledby={labelId} className="flex flex-wrap items-center gap-2">
          {OPTIONS.map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-disabled={sending || undefined}
              onClick={() => void send(value)}
              className={chipClass(sending && picked === value)}
            >
              {label}
            </button>
          ))}
        </div>
        <button
          type="button"
          aria-disabled={sending || undefined}
          onClick={skip}
          className={COMMENT_TOGGLE_CLASSES}
        >
          Not now
        </button>
        {sendingStatus}
      </>
    )
  }

  return (
    <div className={PROMPT_SLOT_CLASSES}>
      <div className={ROW}>{body}</div>
    </div>
  )
}
