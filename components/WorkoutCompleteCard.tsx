import { Suspense, lazy, type ReactNode } from 'react'

import { ChunkBoundary } from '@/components/ChunkBoundary'
import { isFeedbackEnabled } from '@/lib/feedbackClient'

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
  const seedKey =
    difficulty && difficulty.seed != null
      ? `${difficulty.generatorId}:${difficulty.seed}`
      : undefined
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
      {difficulty && isFeedbackEnabled() && (
        <div className="mt-3 border-t-2 border-ink pt-3 dark:border-bone">
          <ChunkBoundary fallback={null}>
            <Suspense fallback={<div className="min-h-[44px]" />}>
              <DifficultyPrompt
                key={seedKey}
                generatorId={difficulty.generatorId}
                seed={difficulty.seed}
                sourceUrl={difficulty.sourceUrl}
              />
            </Suspense>
          </ChunkBoundary>
        </div>
      )}
    </div>
  )
}
