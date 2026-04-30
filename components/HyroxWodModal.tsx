'use client'

import React, { useState } from 'react'
import { Share2, Check } from 'lucide-react'
import { HYROX_EXERCISES } from '@/lib/hyroxExerciseData'
import { HYROX_WOD_DEFAULTS } from '@/lib/hyroxWodGenerator'
import { encodeWodSetup } from '@/lib/hyroxWodSetupLink'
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Skeleton } from '@/components/ui/skeleton'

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
}) => {
  // Initial values from URL/permalink hydrate state once; subsequent prop changes
  // are ignored on purpose (re-opening the modal doesn't reset user edits).
  const [format, setFormat] = useState<HyroxWodFormat>(() => initialFormat ?? 'amrap')
  const [selectedIds, setSelectedIds] = useState<number[]>(() => initialExerciseIds ?? DEFAULT_PICK)
  const [durationMinutes, setDurationMinutes] = useState<number>(
    () => initialDurationMinutes ?? HYROX_WOD_DEFAULTS.durationMinutes
  )
  const [intervalSeconds, setIntervalSeconds] = useState<number>(
    () => initialIntervalSeconds ?? HYROX_WOD_DEFAULTS.intervalSeconds
  )
  const [workSeconds, setWorkSeconds] = useState<number>(
    () => initialWorkSeconds ?? HYROX_WOD_DEFAULTS.workSeconds
  )
  const [restSeconds, setRestSeconds] = useState<number>(
    () => initialRestSeconds ?? HYROX_WOD_DEFAULTS.restSeconds
  )
  const [totalRounds, setTotalRounds] = useState<number>(
    () => initialTotalRounds ?? HYROX_WOD_DEFAULTS.totalRounds
  )
  const [workout, setWorkout] = useState<HyroxWodWorkout | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const limits = STATION_LIMITS[format]

  const handleToggle = (id: number, checked: boolean) => {
    if (checked) {
      setSelectedIds((prev) => [...prev, id])
    } else {
      setSelectedIds((prev) => prev.filter((x) => x !== id))
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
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
      const data: HyroxWodWorkout = await res.json()
      setWorkout(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate WOD')
    } finally {
      setIsLoading(false)
    }
  }

  const handleShare = async () => {
    if (typeof window === 'undefined') return
    const qs = encodeWodSetup({
      format,
      exerciseIds: selectedIds,
      durationMinutes,
      intervalSeconds,
      workSeconds,
      restSeconds,
      totalRounds,
    })
    const url = `${window.location.origin}${window.location.pathname}?${qs}`
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    } catch {
      // Clipboard may be unavailable; surface the URL via prompt as a fallback.
      window.prompt('Copy this link', url)
    }
  }

  const handleReset = () => {
    setWorkout(null)
    setError(null)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] w-[95vw] max-w-3xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-fg">
            HYROX WOD Mode — Discipline Practice
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-fg">Format</label>
              <Select value={format} onValueChange={(val) => setFormat(val as HyroxWodFormat)}>
                <SelectTrigger className="h-12 w-full rounded-none text-fg dark:border-bone dark:bg-ink-2">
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
                <label className="block text-sm font-medium text-fg">Total minutes</label>
                <input
                  type="number"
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
                <label className="block text-sm font-medium text-fg">Interval (sec)</label>
                <input
                  type="number"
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
                  <label className="block text-sm font-medium text-fg">Work (sec)</label>
                  <input
                    type="number"
                    min={15}
                    max={300}
                    step={5}
                    value={workSeconds}
                    onChange={(e) => setWorkSeconds(Number(e.target.value))}
                    className="h-12 w-full rounded-none border border-ink bg-bone px-3 text-fg dark:border-bone dark:bg-ink-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-fg">Rest (sec)</label>
                  <input
                    type="number"
                    min={0}
                    max={300}
                    step={5}
                    value={restSeconds}
                    onChange={(e) => setRestSeconds(Number(e.target.value))}
                    className="h-12 w-full rounded-none border border-ink bg-bone px-3 text-fg dark:border-bone dark:bg-ink-2"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-fg">Rounds</label>
                  <input
                    type="number"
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

          <div className="space-y-3">
            <label className="text-sm font-medium text-fg">
              Stations ({limits.min}–{limits.max})
            </label>
            <div className="grid grid-cols-1 gap-3 rounded-none bg-surface-2 p-4 dark:bg-ink-2 sm:grid-cols-2">
              {HYROX_EXERCISES.map((ex) => (
                <div key={ex.id} className="flex items-center space-x-3 py-1">
                  <Checkbox
                    id={`wod-ex-${ex.id}`}
                    checked={selectedIds.includes(ex.id)}
                    onCheckedChange={(checked) => handleToggle(ex.id, checked === true)}
                    className="h-5 w-5"
                  />
                  <label
                    htmlFor={`wod-ex-${ex.id}`}
                    className="flex min-h-[44px] flex-1 cursor-pointer items-center text-sm font-medium text-fg"
                  >
                    {ex.name}
                  </label>
                </div>
              ))}
            </div>
            <p className="text-xs text-fg-muted">Selected: {selectedIds.length}</p>
          </div>

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400" role="alert">
              {error}
            </p>
          )}

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="submit"
              disabled={isLoading}
              className="h-12 flex-1 rounded-none bg-ink px-4 py-2 text-bone hover:bg-ink/90"
            >
              {isLoading ? 'Generating...' : 'Generate WOD'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleShare}
              className="h-12 px-4 py-2 sm:w-auto"
            >
              {copied ? (
                <>
                  <Check className="mr-2 h-4 w-4" /> Copied
                </>
              ) : (
                <>
                  <Share2 className="mr-2 h-4 w-4" /> Share
                </>
              )}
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

        {isLoading && !workout && (
          <div className="mt-8 space-y-3 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
        )}

        {workout && (
          <div className="mt-8 space-y-4 rounded-none bg-surface-2 p-4 dark:bg-ink-2">
            <WodOutput workout={workout} />
          </div>
        )}
      </DialogContent>
    </Dialog>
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
              Round {i + 1} ({round.reps} scaler):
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
