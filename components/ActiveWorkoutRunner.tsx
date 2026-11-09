'use client'

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react'

import { Dialog, DialogContent } from '@/components/ui/dialog'
import type { GeneratedWorkout, WorkoutType } from '@/types/workouts'

interface Props {
  isOpen: boolean
  onClose: () => void
  onComplete?: (elapsedSeconds: number) => void
  workout?: GeneratedWorkout
  type?: WorkoutType
  targetTime?: number
  steps?: RunnerStep[]
}

export interface RunnerStep {
  label: string
  detail?: string
  durationSeconds?: number
}

function buildSteps(
  workout: GeneratedWorkout,
  type: WorkoutType,
  targetTime: number
): RunnerStep[] {
  if (type === 'emom' && workout.emom) {
    if (workout.emom.mode === 'alternating') {
      return workout.emom.schedule.map((round, i) => ({
        label: `Minute ${i * (workout.emom!.intervalSeconds / 60) + 1}`,
        detail: round.map((m) => `${m.units} ${m.exercise.name}`).join(' + '),
      }))
    }
    const total = workout.emom.totalMinutes
    const interval = workout.emom.intervalSeconds / 60
    const rounds = Math.max(1, Math.floor(total / interval))
    const body = workout.movements.map((m) => `${m.units} ${m.exercise.name}`).join(' + ')
    return Array.from({ length: rounds }, (_, i) => ({
      label: `Interval ${i + 1} of ${rounds}`,
      detail: body,
    }))
  }

  if (type === '21-15-9') {
    return [21, 15, 9].flatMap((reps, roundIdx) =>
      workout.movements.map((m) => ({
        label: `Round ${roundIdx + 1} — ${reps} reps`,
        detail: m.exercise.name,
      }))
    )
  }

  if (type === 'totalreps') {
    return workout.movements.map((m) => ({
      label: `${m.units} ${m.exercise.modality === 'calories' ? 'cal' : 'reps'}`,
      detail: m.exercise.name,
    }))
  }

  // couplet/triplet: N rounds × movements
  const rounds = workout.rounds ?? 1
  const steps: RunnerStep[] = []
  for (let r = 0; r < rounds; r++) {
    for (const m of workout.movements) {
      steps.push({
        label: `Round ${r + 1} of ${rounds}`,
        detail: `${m.units} ${m.exercise.modality === 'calories' ? 'cal' : 'reps'} ${m.exercise.name}`,
      })
    }
  }
  // Reference targetTime so unused-param lint stays quiet in future edits.
  void targetTime
  return steps
}

function stepAnnouncement(steps: RunnerStep[], index: number): string {
  const s = steps[index]
  if (!s) return ''
  return s.detail ? `${s.label}: ${s.detail}` : s.label
}

function runningAnnouncement(isRunning: boolean): string {
  return isRunning ? 'Resumed' : 'Paused'
}

// Crossfades the step content via the View Transitions API where supported;
// falls back to an instant swap (Firefox, or reduced-motion where the browser
// skips the transition itself).
function withStepTransition(update: () => void) {
  if (typeof document !== 'undefined' && 'startViewTransition' in document) {
    document.startViewTransition(update)
  } else {
    update()
  }
}

const ActiveWorkoutRunner: React.FC<Props> = ({
  isOpen,
  onClose,
  onComplete,
  workout,
  type,
  targetTime,
  steps: givenSteps,
}) => {
  const steps = useMemo(
    () =>
      givenSteps ??
      (workout && type ? buildSteps(workout, type, targetTime ?? 0) : ([] as RunnerStep[])),
    [givenSteps, workout, type, targetTime]
  )
  const [index, setIndex] = useState(0)
  const [elapsed, setElapsed] = useState(0)
  const [stepStart, setStepStart] = useState(0)
  const tickRef = useRef<(sec: number) => void>(() => {})
  const [running, setRunning] = useState(true)
  const [liveAnnouncement, setLiveAnnouncement] = useState('')
  const wakeLockRef = useRef<WakeLockSentinel | null>(null)
  const prevOpenRef = useRef(false)
  const prevRunningRef = useRef(true)
  const accumulatedMsRef = useRef(0)
  const segmentStartRef = useRef(0)

  // Reset when opening with a fresh workout — bridging dialog-open state into internal progress.
  useEffect(() => {
    if (isOpen) {
      accumulatedMsRef.current = 0
      segmentStartRef.current = Date.now()
      /* eslint-disable react-hooks/set-state-in-effect */
      setIndex(0)
      setElapsed(0)
      setStepStart(0)
      setRunning(true)
      /* eslint-enable react-hooks/set-state-in-effect */
    }
  }, [isOpen, workout, givenSteps])

  // Timer
  useEffect(() => {
    if (!isOpen || !running) return
    segmentStartRef.current = Date.now()
    const readElapsedMs = () => accumulatedMsRef.current + (Date.now() - segmentStartRef.current)
    const id = window.setInterval(() => {
      const sec = Math.floor(readElapsedMs() / 1000)
      setElapsed(sec)
      tickRef.current(sec)
    }, 1000)
    return () => {
      window.clearInterval(id)
      accumulatedMsRef.current = readElapsedMs()
    }
  }, [isOpen, running])

  // Screen wake lock
  useEffect(() => {
    if (!isOpen) return
    let cancelled = false
    const acquire = async () => {
      try {
        const nav = navigator as Navigator & {
          wakeLock?: { request: (t: 'screen') => Promise<WakeLockSentinel> }
        }
        if (nav.wakeLock) {
          const lock = await nav.wakeLock.request('screen')
          if (cancelled) {
            lock.release().catch(() => {})
          } else {
            wakeLockRef.current = lock
          }
        }
      } catch {
        // Wake lock unsupported or denied. Fine — just nothing to release.
      }
    }
    acquire()
    return () => {
      cancelled = true
      wakeLockRef.current?.release().catch(() => {})
      wakeLockRef.current = null
    }
  }, [isOpen])

  const vibrate = useCallback((pattern: number | number[]) => {
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate(pattern)
      } catch {
        // Some browsers throw if not a user gesture — ignore.
      }
    }
  }, [])

  const next = useCallback(
    (at?: number) => {
      setStepStart(at ?? elapsed)
      withStepTransition(() => {
        setIndex((i) => {
          const n = Math.min(i + 1, steps.length - 1)
          if (n !== i) vibrate(30)
          return n
        })
      })
    },
    [steps.length, vibrate, elapsed]
  )

  const prev = useCallback(() => {
    setStepStart(elapsed)
    withStepTransition(() => {
      setIndex((i) => Math.max(i - 1, 0))
    })
  }, [elapsed])

  const stepDuration = steps[index]?.durationSeconds
  const remaining =
    stepDuration !== undefined ? Math.max(0, stepDuration - (elapsed - stepStart)) : null

  useEffect(() => {
    tickRef.current = (sec: number) => {
      const duration = steps[index]?.durationSeconds
      if (duration !== undefined && sec - stepStart >= duration && index < steps.length - 1) {
        next(sec)
      }
    }
  }, [steps, index, stepStart, next])

  // Keyboard shortcuts
  useEffect(() => {
    if (!isOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault()
        next()
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault()
        prev()
      } else if (e.key.toLowerCase() === 'p') {
        setRunning((r) => !r)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [isOpen, next, prev])

  // Announce step transitions and pause/resume (skip the initial dialog open)
  useEffect(() => {
    const wasOpen = prevOpenRef.current
    prevOpenRef.current = isOpen
    if (!isOpen || !wasOpen) {
      prevRunningRef.current = running
      return
    }
    if (prevRunningRef.current !== running) {
      prevRunningRef.current = running
      setLiveAnnouncement(runningAnnouncement(running))
    } else {
      setLiveAnnouncement(stepAnnouncement(steps, index))
    }
  }, [index, running, isOpen, steps])

  const step = steps[index]
  const mins = Math.floor(elapsed / 60)
  const secs = elapsed % 60
  const progress = steps.length > 1 ? (index / (steps.length - 1)) * 100 : 100
  const isLast = index === steps.length - 1

  return (
    <Dialog open={isOpen} onOpenChange={(o) => !o && onClose()}>
      <DialogContent
        aria-label="Active workout"
        showClose={false}
        className="flex h-[100dvh] max-h-[100dvh] w-full max-w-none flex-col justify-between gap-6 border-bone bg-ink p-6 text-bone dark:bg-ink sm:h-[80vh] sm:max-h-[80vh]"
      >
        <div className="flex items-center justify-between text-sm">
          <button
            onClick={onClose}
            aria-label="Exit workout"
            className="inline-flex min-h-[44px] items-center gap-1 border-2 border-bone/40 px-3 font-mono text-xs font-bold uppercase tracking-widest text-bone hover:border-bone focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            <X className="h-4 w-4" aria-hidden="true" />
            Exit
          </button>
          <div className="font-mono text-sm tabular-nums text-bone/80">
            {mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}
          </div>
          <span className="text-sm text-bone/60">
            {index + 1} / {steps.length}
          </span>
        </div>

        <div aria-hidden="true" className="h-2 w-full overflow-hidden border border-bone/40">
          <div
            className="h-full bg-lime transition-[width] duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div
          style={{ viewTransitionName: 'workout-step' } as React.CSSProperties}
          className="flex flex-1 flex-col items-center justify-center gap-4 text-center"
        >
          <div className="font-mono text-xs font-bold uppercase tracking-widest text-lime">
            {step?.label}
          </div>
          {remaining !== null && (
            <div
              className="font-display text-7xl tabular-nums leading-none tracking-wide text-lime"
              aria-label={`${remaining} seconds left`}
            >
              {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
            </div>
          )}
          <div className="font-display text-5xl leading-tight tracking-wide sm:text-6xl">
            {step?.detail ?? '—'}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            onClick={prev}
            disabled={index === 0}
            aria-label="Previous step"
            className="flex h-14 w-14 items-center justify-center border-2 border-bone text-bone transition hover:bg-bone hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink disabled:opacity-30"
          >
            <ChevronLeft className="h-6 w-6" aria-hidden="true" />
          </button>

          <button
            onClick={() => setRunning((r) => !r)}
            aria-label={running ? 'Pause timer' : 'Resume timer'}
            className="flex h-14 w-14 items-center justify-center border-2 border-bone text-bone transition hover:bg-bone hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            {running ? (
              <Pause className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Play className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <button
            onClick={
              isLast
                ? () => {
                    onComplete?.(elapsed)
                    onClose()
                  }
                : () => next()
            }
            aria-label={isLast ? 'Finish workout' : 'Next step'}
            className="flex h-14 min-w-[8rem] flex-1 items-center justify-center gap-2 border-2 border-lime bg-lime px-6 font-mono text-sm font-bold uppercase tracking-widest text-ink transition hover:bg-lime-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime focus-visible:ring-offset-2 focus-visible:ring-offset-ink"
          >
            {isLast ? 'Done' : 'Next'}
            {!isLast && <ChevronRight className="h-5 w-5" aria-hidden="true" />}
          </button>
        </div>
        <div role="status" aria-live="polite" aria-atomic="true" className="sr-only">
          {liveAnnouncement}
        </div>
      </DialogContent>
    </Dialog>
  )
}

export default ActiveWorkoutRunner
