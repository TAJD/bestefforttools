'use client'

import { useEffect, useId, useRef, useState } from 'react'

import { LABEL_CLASSES } from '@/components/feedbackStyles'
import { chipClass } from '@/components/ui/choice-chips'
import { isFeedbackEnabled, submitFeedback } from '@/lib/feedbackClient'
import { canPrompt, recordDismiss, recordReply, recordShown } from '@/lib/feedbackPrompts'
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

const ROW = 'flex min-h-[44px] flex-wrap items-center gap-2'
const focusOnMount = (el: HTMLElement | null) => el?.focus()

export default function DifficultyPrompt({ generatorId, seed, sourceUrl }: DifficultyPromptProps) {
  const labelId = useId()
  const seedKey = seed != null ? `${generatorId}:${seed}` : undefined
  const [eligible] = useState(() => isFeedbackEnabled() && canPrompt('difficulty', seedKey))
  const [stage, setStage] = useState<Stage>('idle')
  const [picked, setPicked] = useState<Difficulty | null>(null)
  const sendingRef = useRef(false)

  useEffect(() => {
    if (eligible) recordShown('difficulty', seedKey)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (!eligible) return null

  const send = async (difficulty: Difficulty) => {
    if (sendingRef.current) return
    sendingRef.current = true
    setPicked(difficulty)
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

  if (stage === 'sent' || stage === 'skipped') {
    return (
      <div className={ROW}>
        <span
          role="status"
          tabIndex={-1}
          ref={focusOnMount}
          className={cn(LABEL_CLASSES, 'outline-none')}
        >
          {stage === 'sent' ? 'Thanks, noted.' : 'No problem.'}
        </span>
      </div>
    )
  }

  if (stage === 'failed') {
    return (
      <div role="alert" className={ROW}>
        <span className={LABEL_CLASSES}>Couldn’t send.</span>
        <button
          type="button"
          ref={focusOnMount}
          onClick={() => picked && void send(picked)}
          className={cn(chipClass(false), 'px-3')}
        >
          Retry
        </button>
      </div>
    )
  }

  const sending = stage === 'sending'
  return (
    <div className={ROW}>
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
            className={cn(chipClass(sending && picked === value), 'px-3')}
          >
            {label}
          </button>
        ))}
      </div>
      <button
        type="button"
        aria-disabled={sending || undefined}
        onClick={skip}
        className="inline-flex min-h-[44px] items-center font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted underline hover:text-ink dark:hover:text-bone"
      >
        Not now
      </button>
    </div>
  )
}
