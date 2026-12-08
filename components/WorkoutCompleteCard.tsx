import { Suspense, lazy, useId, useState, type ReactNode } from 'react'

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
}: {
  stats: [string, string][]
  children?: ReactNode
  difficulty?: { generatorId: string; seed: string | number | null; sourceUrl?: string }
}) {
  const completionId = useId()
  const seed = difficulty ? (difficulty.seed ?? completionId) : null
  const seedKey = difficulty ? promptSeedKey(difficulty.generatorId, seed) : undefined
  const [showPrompt] = useState(
    () => !!difficulty && isFeedbackEnabled() && canPrompt('difficulty', seedKey)
  )
  return (
    <div className="mt-4 border-2 border-ink bg-surface-2 p-4 text-fg dark:border-lime dark:bg-ink">
      <div role="status">
        <p className="font-display text-2xl tracking-wide">Workout complete</p>
        <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm">
          {stats.map(([label, value]) => (
            <div key={label}>
              <dt className="text-fg-muted">{label}</dt>
              <dd className="font-display text-xl tracking-wide">{value}</dd>
            </div>
          ))}
        </dl>
        {children && <p className="mt-2 text-sm font-medium">{children}</p>}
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
              seed={seed}
              sourceUrl={difficulty.sourceUrl}
            />
          </Suspense>
        </ChunkBoundary>
      )}
    </div>
  )
}
