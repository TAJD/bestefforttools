'use client'

import React, { useCallback, useState } from 'react'
import { HYROX_EXERCISES } from '@/lib/hyroxExerciseData'
import { HYROX_WOD_DEFAULTS } from '@/lib/hyroxWodGenerator'
import { buildHyroxWodShareSpec } from '@/lib/hyroxWodSharePayload'
import { useWorkoutShare } from '@/lib/useWorkoutShare'
import type { HyroxWodFormat, HyroxWodWorkout } from '@/types/hyrox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { FormErrorAlert } from '@/components/FormErrorAlert'
import { HyroxLoadingSkeleton, HyroxModalShell } from '@/components/hyrox/HyroxModalShell'
import {
  useAutogenerateFromSeed,
  useHyroxSeedState,
} from '@/components/hyrox/useHyroxSeedAutogenerate'
import { WorkoutShareMenu } from '@/components/WorkoutShareMenu'

interface HyroxWodModalProps {
  isOpen: boolean
  onClose: () => void
  initialFormat?: HyroxWodFormat
  initialExerciseIds?: number[]
  initialDurationMinutes?: number
  initialIntervalSeconds?: number
  initialWorkSeconds?: number
  initialRestSeconds?: number
  initialTotalRounds?: number
  initialSeed?: string
  triggerRef?: React.RefObject<HTMLElement | null>
}

const FORMAT_OPTIONS: { value: HyroxWodFormat; label: string; help: string }[] = [
  { value: 'amrap', label: 'AMRAP', help: 'As many rounds as possible in the time cap' },
  { value: 'emom', label: 'EMOM', help: 'One station per minute, on the minute' },
  { value: '21-15-9', label: '21-15-9', help: 'Three descending rounds, classic couplet/triplet' },
  { value: 'intervals', label: 'Intervals', help: 'Work / rest cycles, rotate stations' },
]

const STATION_LIMITS: Record<HyroxWodFormat, { min: number; max: number }> = {
  amrap: { min: 2, max: 4 },
  emom: { min: 2, max: 4 },
  '21-15-9': { min: 2, max: 3 },
  intervals: { min: 2, max: 4 },
}

const DEFAULT_PICK = HYROX_EXERCISES.slice(0, 2).map((ex) => ex.id)

interface WodInitial {
  format: HyroxWodFormat
  selectedIds: number[]
  durationMinutes: number
  intervalSeconds: number
  workSeconds: number
  restSeconds: number
  totalRounds: number
}

function resolveWodInitial(props: {
  initialFormat?: HyroxWodFormat
  initialExerciseIds?: number[]
  initialDurationMinutes?: number
  initialIntervalSeconds?: number
  initialWorkSeconds?: number
  initialRestSeconds?: number
  initialTotalRounds?: number
}): WodInitial {
  return {
    format: props.initialFormat ?? 'amrap',
    selectedIds: props.initialExerciseIds ?? DEFAULT_PICK,
    durationMinutes: props.initialDurationMinutes ?? HYROX_WOD_DEFAULTS.durationMinutes,
    intervalSeconds: props.initialIntervalSeconds ?? HYROX_WOD_DEFAULTS.intervalSeconds,
    workSeconds: props.initialWorkSeconds ?? HYROX_WOD_DEFAULTS.workSeconds,
    restSeconds: props.initialRestSeconds ?? HYROX_WOD_DEFAULTS.restSeconds,
    totalRounds: props.initialTotalRounds ?? HYROX_WOD_DEFAULTS.totalRounds,
  }
}

export const HyroxWodModal: React.FC<HyroxWodModalProps> = ({
  isOpen,
  onClose,
  initialFormat,
  initialExerciseIds,
  initialDurationMinutes,
  initialIntervalSeconds,
  initialWorkSeconds,
  initialRestSeconds,
  initialTotalRounds,
  initialSeed,
  triggerRef,
}) => {
  // Initial values from URL/permalink hydrate state once; subsequent prop changes
  // are ignored on purpose (re-opening the modal doesn't reset user edits).
  const [initial] = useState<WodInitial>(() =>
    resolveWodInitial({
      initialFormat,
      initialExerciseIds,
      initialDurationMinutes,
      initialIntervalSeconds,
      initialWorkSeconds,
      initialRestSeconds,
      initialTotalRounds,
    })
  )
  const [format, setFormat] = useState<HyroxWodFormat>(initial.format)
  const [selectedIds, setSelectedIds] = useState<number[]>(initial.selectedIds)
  const [durationMinutes, setDurationMinutes] = useState<number>(initial.durationMinutes)
  const [intervalSeconds, setIntervalSeconds] = useState<number>(initial.intervalSeconds)
  const [workSeconds, setWorkSeconds] = useState<number>(initial.workSeconds)
  const [restSeconds, setRestSeconds] = useState<number>(initial.restSeconds)
  const [totalRounds, setTotalRounds] = useState<number>(initial.totalRounds)
  const [workout, setWorkout] = useState<HyroxWodWorkout | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  // Seed of the currently-displayed workout — drives the share link's `ws` key
  // so a recipient regenerates exactly the same workout. Set from the API
  // response after each generate; hydrated from initialSeed on first mount.
  const { seed, setSeed, pendingSeed, setPendingSeed } = useHyroxSeedState(initialSeed)

  const limits = STATION_LIMITS[format]
  const atMax = selectedIds.length >= limits.max

  const handleFormatChange = (next: HyroxWodFormat) => {
    setFormat(next)
    setSelectedIds((prev) => prev.slice(0, STATION_LIMITS[next].max))
  }

  const handleToggle = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id])
    } else {
      setSelectedIds((prev) => prev.filter((x) => x !== id))
    }
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError(null)

    if (selectedIds.length < limits.min) {
      setError(`Pick at least ${limits.min} stations`)
      return
    }
    if (selectedIds.length > limits.max) {
      setError(`Pick at most ${limits.max} stations for this format`)
      return
    }

    const exercises = HYROX_EXERCISES.filter((ex) => selectedIds.includes(ex.id))

    const config = {
      format,
      exercises,
      durationMinutes,
      intervalSeconds,
      workSeconds,
      restSeconds,
      totalRounds,
      ...(pendingSeed ? { seed: pendingSeed } : {}),
    }

    setIsLoading(true)
    try {
      const res = await fetch('/api/hyroxwod', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(config),
      })
      if (!res.ok) {
        const body = await res.json().catch(() => ({}))
        throw new Error(body.error || 'Failed to generate WOD')
      }
      const data: HyroxWodWorkout & { seed?: string } = await res.json()
      setWorkout(data)
      if (data.seed) setSeed(data.seed)
      setPendingSeed(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate WOD')
    } finally {
      setIsLoading(false)
    }
  }

  const buildShareSpec = useCallback(
    () =>
      workout
        ? buildHyroxWodShareSpec({
            workout,
            format,
            exerciseIds: selectedIds,
            durationMinutes,
            intervalSeconds,
            workSeconds,
            restSeconds,
            totalRounds,
            seed,
          })
        : null,
    [
      workout,
      format,
      selectedIds,
      durationMinutes,
      intervalSeconds,
      workSeconds,
      restSeconds,
      totalRounds,
      seed,
    ]
  )

  const share = useWorkoutShare(buildShareSpec)

  // Auto-fire when arriving from a seed share link so the recipient sees
  // the exact workout immediately.
  useAutogenerateFromSeed(isOpen, initialSeed, () => void handleSubmit())

  const handleReset = () => {
    setWorkout(null)
    setError(null)
  }

  return (
    <HyroxModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="HYROX WOD Mode — Discipline Practice"
      description="Pick a training format and 2–4 HYROX stations to generate a workout of the day."
      triggerRef={triggerRef}
    >
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="wod-format-select" className="block text-sm font-medium text-fg">
              Format
            </label>
            <Select
              value={format}
              onValueChange={(val) => handleFormatChange(val as HyroxWodFormat)}
            >
              <SelectTrigger
                id="wod-format-select"
                className="h-12 w-full rounded-none text-fg dark:border-bone dark:bg-ink-2"
              >
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-none border border-ink bg-bone">
                {FORMAT_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value} className="text-fg">
                    {opt.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <p className="mt-1 text-xs text-fg-muted">
              {FORMAT_OPTIONS.find((o) => o.value === format)?.help}
            </p>
          </div>

          {(format === 'amrap' || format === 'emom') && (
            <div>
              <label htmlFor="wod-duration-minutes" className="block text-sm font-medium text-fg">
                Total minutes
              </label>
              <input
                id="wod-duration-minutes"
                type="number"
                inputMode="numeric"
                min={1}
                max={60}
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                className="h-12 w-full rounded-none border border-ink bg-bone px-3 text-fg dark:border-bone dark:bg-ink-2"
              />
            </div>
          )}

          {format === 'emom' && (
            <div>
              <label htmlFor="wod-interval-seconds" className="block text-sm font-medium text-fg">
                Interval (sec)
              </label>
              <input
                id="wod-interval-seconds"
                type="number"
                inputMode="numeric"
                min={30}
                max={300}
                step={15}
                value={intervalSeconds}
                onChange={(e) => setIntervalSeconds(Number(e.target.value))}
                className="h-12 w-full rounded-none border border-ink bg-bone px-3 text-fg dark:border-bone dark:bg-ink-2"
              />
            </div>
          )}

          {format === 'intervals' && (
            <>
              <div>
                <label htmlFor="wod-work-seconds" className="block text-sm font-medium text-fg">
                  Work (sec)
                </label>
                <input
                  id="wod-work-seconds"
                  type="number"
                  inputMode="numeric"
                  min={15}
                  max={300}
                  step={5}
                  value={workSeconds}
                  onChange={(e) => setWorkSeconds(Number(e.target.value))}
                  className="h-12 w-full rounded-none border border-ink bg-bone px-3 text-fg dark:border-bone dark:bg-ink-2"
                />
              </div>
              <div>
                <label htmlFor="wod-rest-seconds" className="block text-sm font-medium text-fg">
                  Rest (sec)
                </label>
                <input
                  id="wod-rest-seconds"
                  type="number"
                  inputMode="numeric"
                  min={0}
                  max={300}
                  step={5}
                  value={restSeconds}
                  onChange={(e) => setRestSeconds(Number(e.target.value))}
                  className="h-12 w-full rounded-none border border-ink bg-bone px-3 text-fg dark:border-bone dark:bg-ink-2"
                />
              </div>
              <div>
                <label htmlFor="wod-total-rounds" className="block text-sm font-medium text-fg">
                  Rounds
                </label>
                <input
                  id="wod-total-rounds"
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={30}
                  value={totalRounds}
                  onChange={(e) => setTotalRounds(Number(e.target.value))}
                  className="h-12 w-full rounded-none border border-ink bg-bone px-3 text-fg dark:border-bone dark:bg-ink-2"
                />
              </div>
            </>
          )}
        </div>

        <fieldset className="space-y-3">
          <legend className="text-sm font-medium text-fg">
            Stations ({limits.min}–{limits.max})
          </legend>
          <div className="grid grid-cols-1 gap-3 rounded-none bg-surface-2 p-4 dark:bg-ink-2 sm:grid-cols-2">
            {HYROX_EXERCISES.map((ex) => {
              const checked = selectedIds.includes(ex.id)
              const disabled = atMax && !checked
              return (
                <div key={ex.id} className="flex items-center space-x-3 py-1">
                  <Checkbox
                    id={`wod-ex-${ex.id}`}
                    checked={checked}
                    disabled={disabled}
                    onCheckedChange={(state) => handleToggle(ex.id, state === true)}
                    className="h-5 w-5"
                  />
                  <label
                    htmlFor={`wod-ex-${ex.id}`}
                    className={`flex min-h-[44px] flex-1 items-center text-sm font-medium ${
                      disabled ? 'cursor-not-allowed text-fg-muted' : 'cursor-pointer text-fg'
                    }`}
                  >
                    {ex.name}
                  </label>
                </div>
              )
            })}
          </div>
          <p className="text-xs text-fg-muted" aria-live="polite">
            {selectedIds.length} of {limits.max} selected
            {atMax ? ' · maximum for this format' : ''}
          </p>
        </fieldset>

        <FormErrorAlert error={error} />

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="submit"
            variant="solid"
            disabled={isLoading}
            className="h-12 flex-1 px-4 py-2"
          >
            {isLoading ? 'Generating...' : 'Generate WOD'}
          </Button>
          {workout && (
            <Button
              type="button"
              variant="outline"
              onClick={handleReset}
              className="h-12 px-4 py-2 sm:w-auto"
            >
              Reset
            </Button>
          )}
        </div>
      </form>

      {isLoading && !workout && <HyroxLoadingSkeleton />}

      {workout && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="mt-8 space-y-4 rounded-none bg-surface-2 p-4 dark:bg-ink-2"
        >
          <WodOutput workout={workout} />
          <div className="border-t-2 border-ink pt-4 dark:border-bone">
            <WorkoutShareMenu controller={share} variant="solid" />
          </div>
          <FeedbackWidget key={seed} />
        </div>
      )}
    </HyroxModalShell>
  )
}

const formatAmount = (amount: number, unit: 'distance' | 'rep') =>
  unit === 'distance' ? `${amount}m` : `${amount} reps`

const WodOutput: React.FC<{ workout: HyroxWodWorkout }> = ({ workout }) => {
  if (workout.format === 'amrap') {
    return (
      <div className="space-y-2">
        <p className="font-semibold">AMRAP {workout.durationMinutes} minutes</p>
        <ul className="list-disc pl-5">
          {workout.prescriptions.map((p, i) => (
            <li key={i}>
              {p.name}: {formatAmount(p.amount, p.unit)}
            </li>
          ))}
        </ul>
      </div>
    )
  }
  if (workout.format === 'emom') {
    return (
      <div className="space-y-2">
        <p className="font-semibold">
          EMOM — {workout.totalMinutes} min, every {workout.intervalSeconds}s
        </p>
        <ol className="list-decimal pl-5">
          {workout.rotation.map((p, i) => (
            <li key={i}>
              {p.name}: {formatAmount(p.amount, p.unit)}
            </li>
          ))}
        </ol>
        <p className="text-xs text-fg-muted">Rotate through this list each interval.</p>
      </div>
    )
  }
  if (workout.format === '21-15-9') {
    return (
      <div className="space-y-2">
        <p className="font-semibold">21-15-9, for time</p>
        {workout.rounds.map((round, i) => (
          <div key={i}>
            <p className="text-sm font-medium">
              Round {i + 1} · {round.reps}
            </p>
            <ul className="list-disc pl-5">
              {round.prescriptions.map((p, j) => (
                <li key={j}>
                  {p.name}: {formatAmount(p.amount, p.unit)}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    )
  }
  // intervals
  return (
    <div className="space-y-2">
      <p className="font-semibold">
        Intervals — {workout.totalRounds} × ({workout.workSeconds}s work / {workout.restSeconds}s
        rest)
      </p>
      <ol className="list-decimal pl-5">
        {workout.rotation.map((p, i) => (
          <li key={i}>
            {p.name}: {formatAmount(p.amount, p.unit)}
          </li>
        ))}
      </ol>
      <p className="text-xs text-fg-muted">Rotate through stations each work interval.</p>
    </div>
  )
}
