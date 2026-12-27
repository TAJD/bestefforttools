import { lazy, Suspense, useState, type ReactNode } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { RunnerStep } from '@/components/ActiveWorkoutRunner'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { MarkDone } from '@/components/MarkDone'
import { logActivity, resultKey, type ToolActivity } from '@/lib/workoutHistory'
import { formatElapsed, WorkoutCompleteCard } from '@/components/WorkoutCompleteCard'
import { WorkoutShareMenu } from '@/components/WorkoutShareMenu'
import type { UseWorkoutShareResult } from '@/lib/useWorkoutShare'
import { useRevealResult } from '@/lib/useRevealResult'
import type { DimensionedExercise } from '@/types/hyrox'

const ActiveWorkoutRunner = lazy(() => import('@/components/ActiveWorkoutRunner'))

interface HyroxResultProps {
  runnerSteps?: RunnerStep[]
  revealKey: unknown
  announcement: string
  share: UseWorkoutShareResult
  feedbackKey: string | number | null
  generatorId: string
  children: ReactNode
  footer?: ReactNode
  log: { tool: ToolActivity['tool']; title: string; summary: string; minutes: number }
}

export function HyroxResult({
  revealKey,
  announcement,
  share,
  feedbackKey,
  generatorId,
  children,
  footer,
  runnerSteps,
  log,
}: HyroxResultProps) {
  const ref = useRevealResult<HTMLElement>(revealKey, { onMount: true })
  const [runnerOpen, setRunnerOpen] = useState(false)
  const [finishedRun, setFinishedRun] = useState<{ elapsed: number; key: unknown } | null>(null)
  const finished = finishedRun && finishedRun.key === revealKey ? finishedRun.elapsed : null
  const link = share.getLink()
  const url = link ? new URL(link) : null
  const href = url ? `${url.pathname}${url.search}` : null
  const activity: ToolActivity | null = href
    ? {
        tool: log.tool,
        title: log.title,
        summary: log.summary,
        href,
        key: resultKey(log.tool, href),
      }
    : null
  return (
    <section
      ref={ref}
      tabIndex={-1}
      aria-label="Your workout"
      className="mt-6 scroll-mt-4 space-y-4 border-2 border-ink bg-surface-2 p-4 focus:outline-none dark:border-bone dark:bg-ink-2"
    >
      <p role="status" aria-live="polite" aria-atomic="true" className="sr-only">
        {announcement}
      </p>
      <h3 className="mb-0 font-mono text-xs font-bold uppercase tracking-widest text-fg">
        Your workout
      </h3>
      {children}
      {runnerSteps && runnerSteps.length > 0 && (
        <Button
          type="button"
          size="lg"
          onClick={() => {
            setFinishedRun(null)
            setRunnerOpen(true)
          }}
          className="min-h-[52px] w-full"
        >
          <Play aria-hidden="true" />
          Start workout
        </Button>
      )}
      {finished !== null && runnerSteps && (
        <WorkoutCompleteCard
          stats={[
            ['Time', formatElapsed(finished)],
            ['Steps', String(runnerSteps.length)],
          ]}
          difficulty={{ generatorId, seed: feedbackKey, sourceUrl: link ?? undefined }}
          hint=" Rate the session below."
        >
          Saved to your history. Share it below.
        </WorkoutCompleteCard>
      )}
      {activity && <MarkDone activity={activity} minutes={log.minutes} className="w-full" />}
      {runnerOpen && runnerSteps && (
        <Suspense fallback={null}>
          <ActiveWorkoutRunner
            isOpen={runnerOpen}
            onClose={() => setRunnerOpen(false)}
            onComplete={(elapsed) => {
              setFinishedRun({ elapsed, key: revealKey })
              if (activity) logActivity(activity, Math.max(1, Math.round(elapsed / 60)))
            }}
            steps={runnerSteps}
          />
        </Suspense>
      )}
      <div className="border-t-2 border-ink pt-4 dark:border-bone">
        <WorkoutShareMenu controller={share} variant="solid" />
      </div>
      <FeedbackWidget
        key={feedbackKey ?? undefined}
        generatorId={generatorId}
        sourceUrl={link ?? undefined}
      />
      {footer}
    </section>
  )
}

export function HyroxRounds({
  rounds,
  exercises,
}: {
  rounds: number
  exercises: DimensionedExercise[]
}) {
  return (
    <div>
      <p className="font-display text-2xl tracking-wide text-fg">{rounds} rounds</p>
      <ol className="mt-2 divide-y divide-ink/20 dark:divide-bone/20">
        {exercises.map((exercise, index) => (
          <li key={index} className="flex flex-wrap items-baseline gap-x-3 py-2">
            <span className="font-mono text-sm font-bold text-fg">
              {exercise.amountPerRound} {exercise.unit === 'distance' ? 'm' : 'reps'}
            </span>
            <span className="text-fg">{exercise.name}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}

export function hyroxRoundsSteps(rounds: number, exercises: DimensionedExercise[]): RunnerStep[] {
  return Array.from({ length: rounds }, (_, r) =>
    exercises.map((exercise) => ({
      label: `Round ${r + 1} of ${rounds}`,
      detail: `${exercise.amountPerRound} ${exercise.unit === 'distance' ? 'm' : 'reps'} ${exercise.name}`,
    }))
  ).flat()
}

export function hyroxRoundsAnnouncement(rounds: number, exercises: DimensionedExercise[]) {
  return `Workout ready: ${rounds} rounds of ${exercises.map((e) => e.name).join(', ')}.`
}

export function HyroxModalActions({ children }: { children: ReactNode }) {
  return (
    <div className="sticky -bottom-4 z-10 -mx-4 flex items-center gap-3 border-t-2 border-ink bg-bone px-4 py-3 dark:border-bone dark:bg-ink sm:-bottom-6 sm:-mx-6 sm:px-6">
      {children}
    </div>
  )
}
