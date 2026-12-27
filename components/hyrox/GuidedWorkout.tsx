import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Play } from 'lucide-react'
import { Button } from '@/components/ui/button'
import type { RunnerStep } from '@/components/ActiveWorkoutRunner'
import { formatElapsed, WorkoutCompleteCard } from '@/components/WorkoutCompleteCard'
import { logActivity, type ToolActivity } from '@/lib/workoutHistory'

const ActiveWorkoutRunner = lazy(() => import('@/components/ActiveWorkoutRunner'))

interface GuidedWorkoutProps {
  steps: RunnerStep[]
  /** Identifies the workout on screen; a change hides the finished summary. */
  resetKey: unknown
  activity: ToolActivity | null
  difficulty: { generatorId: string; seed: string | number | null; sourceUrl?: string }
  savedMessage: string
}

export function GuidedWorkout({
  steps,
  resetKey,
  activity,
  difficulty,
  savedMessage,
}: GuidedWorkoutProps) {
  // Captured on start, so a day rollover can't restart the timer or relabel the session.
  const [run, setRun] = useState<Pick<
    GuidedWorkoutProps,
    'steps' | 'activity' | 'resetKey'
  > | null>(null)
  const [finished, setFinished] = useState<{
    elapsed: number
    steps: number
    resetKey: unknown
  } | null>(null)

  const startRef = useRef<HTMLButtonElement>(null)
  const returnFocus = useRef(false)
  useEffect(() => {
    if (run || !returnFocus.current) return
    returnFocus.current = false
    startRef.current?.focus()
  }, [run])

  return (
    <>
      <Button
        ref={startRef}
        type="button"
        size="lg"
        onClick={() => {
          setFinished(null)
          returnFocus.current = true
          setRun({ steps, activity, resetKey })
        }}
        className="min-h-[52px] w-full"
      >
        <Play aria-hidden="true" />
        Start workout
      </Button>
      {finished && finished.resetKey === resetKey && (
        <WorkoutCompleteCard
          stats={[
            ['Time', formatElapsed(finished.elapsed)],
            ['Steps', String(finished.steps)],
          ]}
          difficulty={difficulty}
          hint=" Rate the session below."
        >
          {savedMessage}
        </WorkoutCompleteCard>
      )}
      {run && (
        <Suspense fallback={null}>
          <ActiveWorkoutRunner
            isOpen
            onClose={() => setRun(null)}
            onComplete={(elapsed) => {
              returnFocus.current = false
              setFinished({ elapsed, steps: run.steps.length, resetKey: run.resetKey })
              if (run.activity) logActivity(run.activity, Math.max(1, Math.round(elapsed / 60)))
            }}
            steps={run.steps}
          />
        </Suspense>
      )}
    </>
  )
}
