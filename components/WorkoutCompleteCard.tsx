import { Suspense, lazy, useEffect, useId, useRef, useState, type ReactNode } from 'react'

import { ChunkBoundary } from '@/components/ChunkBoundary'
import { PROMPT_MIN_HEIGHT, PROMPT_SLOT_CLASSES } from '@/components/feedbackStyles'
import { isFeedbackEnabled } from '@/lib/feedbackClient'
import { canPrompt, promptSeedKey } from '@/lib/feedbackPrompts'

const DifficultyPrompt = lazy(() => import('@/components/DifficultyPrompt'))

export const formatElapsed = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function WorkoutCompleteCard({
  stats,
  children,
  difficulty,
  hint,
}: {
  hint?: ReactNode
  stats: [string, string][]
  children?: ReactNode
  difficulty?: { generatorId: string; seed: string | number | null; sourceUrl?: string }
}) {
  const seedKey = difficulty ? promptSeedKey(difficulty.generatorId, difficulty.seed) : undefined
  const [showPrompt] = useState(
    () => !!difficulty && isFeedbackEnabled() && canPrompt('difficulty', seedKey)
  )
  const titleId = useId()
  const cardRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const active = document.activeElement
    if (!active || active === document.body) cardRef.current?.focus()
  }, [])
  return (
    <div
      ref={cardRef}
      tabIndex={-1}
      role="group"
      aria-labelledby={titleId}
      className="mt-4 border-2 border-ink bg-surface-2 p-4 text-fg focus:outline-none dark:border-lime dark:bg-ink"
    >
      <div role="status">
        <p id={titleId} className="font-display text-2xl tracking-wide">
          Workout complete
        </p>
        <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt className="text-fg-muted">{label}</dt>
              <dd className="font-display text-xl tracking-wide">{value}</dd>
            </div>
          ))}
        </dl>
        {(children || (!showPrompt && hint)) && (
          <p className="mt-2 text-sm font-medium">
            {children}
            {!showPrompt && hint}
          </p>
        )}
      </div>
      {difficulty && showPrompt && (
        <ChunkBoundary fallback={null}>
          <Suspense
            fallback={
              <div className={PROMPT_SLOT_CLASSES}>
                <div className={PROMPT_MIN_HEIGHT} />
              </div>
            }
          >
            <DifficultyPrompt
              key={seedKey}
              generatorId={difficulty.generatorId}
              seed={difficulty.seed}
              sourceUrl={difficulty.sourceUrl}
            />
          </Suspense>
        </ChunkBoundary>
      )}
    </div>
  )
}
