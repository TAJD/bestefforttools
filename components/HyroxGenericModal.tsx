'use client'

import { hyroxGeneratorFooterUrl } from '@/lib/hyroxShareFooter'
import React, { useCallback, useState } from 'react'
import { HYROX_EXERCISES, TIME_BOXES } from '@/lib/hyroxExerciseData'
import { generateHyroxGenericWorkout } from '@/lib/hyroxWorkoutGenerator'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import { lookupSeedTable } from '@/lib/hyroxSeedTable'
import { HYROX_SEED_TABLE } from '@/lib/hyroxSeedTable.generated'
import { encodeGenericSetup, type HyroxGenericSetup } from '@/lib/hyroxGenericShareLink'
import type { ShareSpec } from '@/lib/sharePayload'
import { useWorkoutShare } from '@/lib/useWorkoutShare'
import { TimeBox, HyroxWorkout, DimensionedExercise } from '../types/hyrox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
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

interface HyroxGenericModalProps {
  isOpen: boolean
  onClose: () => void
  initialTimeBoxValue?: number
  initialExerciseCount?: number
  initialSelectedExerciseIds?: number[]
  initialIncludeRunning?: boolean
  initialSeed?: string
  triggerRef?: React.RefObject<HTMLElement | null>
}

export const HyroxGenericModal: React.FC<HyroxGenericModalProps> = ({
  isOpen,
  onClose,
  initialTimeBoxValue,
  initialExerciseCount,
  initialSelectedExerciseIds,
  initialIncludeRunning,
  initialSeed,
  triggerRef,
}) => {
  const [selectedTimeBox, setSelectedTimeBox] = useState<TimeBox>(
    () => TIME_BOXES.find((t) => t.value === initialTimeBoxValue) ?? TIME_BOXES[0]
  )
  const [exerciseCount, setExerciseCount] = useState<number>(() => initialExerciseCount ?? 3)
  const [includeRunning, setIncludeRunning] = useState<boolean>(
    () => initialIncludeRunning ?? false
  )
  const { seed, setSeed, pendingSeed, setPendingSeed } = useHyroxSeedState(initialSeed)
  const [generatedWith, setGeneratedWith] = useState<Omit<HyroxGenericSetup, 'seed'> | null>(null)
  const [selectedExercises, setSelectedExercises] = useState<number[]>(
    () => initialSelectedExerciseIds ?? HYROX_EXERCISES.slice(0, 4).map((ex) => ex.id)
  )
  const [workout, setWorkout] = useState<HyroxWorkout | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)

  const handleExerciseToggle = (exerciseId: number, checked: boolean) => {
    if (checked) {
      setSelectedExercises((prev) => [...prev, exerciseId])
    } else {
      setSelectedExercises((prev) => prev.filter((id) => id !== exerciseId))
    }
  }

  const availableExercises = HYROX_EXERCISES.filter((ex) => selectedExercises.includes(ex.id))

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError(null)

    if (availableExercises.length === 0) {
      setError('Please select at least one exercise')
      return
    }

    if (exerciseCount > availableExercises.length) {
      setError(
        `Cannot select ${exerciseCount} exercises from ${availableExercises.length} available exercises`
      )
      return
    }

    setIsLoading(true)

    const config = {
      selectedTimeBox,
      exerciseCount,
      availableExercises,
      includeRunning,
      ...(pendingSeed ? { seed: pendingSeed } : {}),
    }

    try {
      const seedTableHit = lookupSeedTable({
        table: HYROX_SEED_TABLE,
        selectedTimeBox: config.selectedTimeBox,
        exerciseCount: config.exerciseCount,
        availableExercises: config.availableExercises,
        includeRunning: config.includeRunning,
        requestedSeed: isValidSeed(config.seed) ? config.seed : undefined,
      })
      const resolvedSeed = seedTableHit
        ? seedTableHit.seed
        : isValidSeed(config.seed)
          ? config.seed
          : makeSeed()
      const data: HyroxWorkout & { seed?: string } = seedTableHit
        ? { ...seedTableHit.workout, seed: resolvedSeed }
        : {
            ...generateHyroxGenericWorkout(
              config.selectedTimeBox,
              config.exerciseCount,
              config.availableExercises,
              config.includeRunning,
              rngFromSeed(resolvedSeed)
            ),
            seed: resolvedSeed,
          }
      setWorkout(data)
      setGeneratedWith({
        timeBoxValue: config.selectedTimeBox.value,
        exerciseCount: config.exerciseCount,
        selectedExerciseIds: selectedExercises,
        includeRunning: config.includeRunning,
      })
      if (data.seed) setSeed(data.seed)
      setPendingSeed(null)
    } catch (err) {
      console.error('Error generating workout:', err)
      setError(err instanceof Error ? err.message : 'Failed to generate workout')
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setWorkout(null)
    setError(null)
    setSelectedTimeBox(TIME_BOXES[0])
    setExerciseCount(3)
    setIncludeRunning(false)
    setSelectedExercises(HYROX_EXERCISES.slice(0, 4).map((ex) => ex.id))
  }

  const handleSelectAll = () => {
    setSelectedExercises(HYROX_EXERCISES.map((ex) => ex.id))
  }

  const handleSelectNone = () => {
    setSelectedExercises([])
  }

  const buildShareSpec = useCallback((): ShareSpec | null => {
    if (!workout || !generatedWith) return null
    const { timeBoxValue, exerciseCount: count, includeRunning: running } = generatedWith
    const eyebrow = `${timeBoxValue} min · ${count} exercises${running ? ' · running' : ''}`
    const rows = workout.exercises.map((ex: DimensionedExercise) => ({
      primary: ex.unit === 'distance' ? `${ex.amountPerRound}m` : `${ex.amountPerRound} reps`,
      secondary: ex.name,
    }))
    const headline = `${workout.rounds} rounds · ${rows.length} exercises`
    const setupQs = encodeGenericSetup({ ...generatedWith, ...(seed ? { seed } : {}) })
    const footerUrl = hyroxGeneratorFooterUrl(setupQs)
    return {
      card: {
        badge: 'GENERIC',
        eyebrow,
        headline,
        rows,
        // Headline already mentions rounds — footnote adds non-redundant rest info.
        footnote: 'Rest 30–120s between rounds',
        footerUrl,
        footerPill: seed ? `Seed ${seed}` : undefined,
      },
      textHeader: `HYROX Generic · ${eyebrow}`,
      textFooter: 'Rest 30–120s between rounds',
      buildLink: () => `${window.location.origin}/hyrox-workout-generator?${setupQs}`,
      fileStem: `ironvolume-hyrox-generic-${seed ?? Date.now()}`,
    }
  }, [workout, generatedWith, seed])

  const share = useWorkoutShare(buildShareSpec)

  useAutogenerateFromSeed(isOpen, initialSeed, () => void handleSubmit())

  return (
    <HyroxModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="HYROX Generic Workout Generator"
      description="Select stations, equipment, and duration to build a custom HYROX-style workout."
      triggerRef={triggerRef}
    >
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="generic-duration-select" className="block text-sm font-medium text-fg">
              Target Duration
            </label>
            <Select
              value={selectedTimeBox.value.toString()}
              onValueChange={(val) =>
                setSelectedTimeBox(
                  TIME_BOXES.find((tb) => tb.value === Number(val)) || TIME_BOXES[0]
                )
              }
            >
              <SelectTrigger
                id="generic-duration-select"
                className="h-12 w-full rounded-none text-fg dark:border-bone dark:bg-ink-2"
              >
                <SelectValue placeholder="Select Target Duration" />
              </SelectTrigger>
              <SelectContent className="rounded-none border border-ink bg-bone">
                {TIME_BOXES.map((timeBox) => (
                  <SelectItem
                    key={timeBox.value}
                    value={timeBox.value.toString()}
                    className="text-fg"
                  >
                    {timeBox.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="generic-exercise-count-select"
              className="block text-sm font-medium text-fg"
            >
              Number of Exercises
            </label>
            <Select
              value={exerciseCount.toString()}
              onValueChange={(val) => setExerciseCount(Number(val))}
            >
              <SelectTrigger
                id="generic-exercise-count-select"
                className="h-12 w-full rounded-none text-fg dark:border-bone dark:bg-ink-2"
              >
                <SelectValue placeholder="Select Exercise Count" />
              </SelectTrigger>
              <SelectContent className="rounded-none border border-ink bg-bone">
                {[2, 3, 4, 5, 6].map((count) => (
                  <SelectItem key={count} value={count.toString()} className="text-fg">
                    {count} exercises
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between py-2">
            <label
              htmlFor="hyrox-generic-include-running"
              className="flex min-h-[44px] cursor-pointer items-center text-sm font-medium text-fg"
            >
              Include Running
            </label>
            <Switch
              id="hyrox-generic-include-running"
              checked={includeRunning}
              onCheckedChange={setIncludeRunning}
              className="h-8 w-20 rounded border bg-ink p-2 text-sm text-bone dark:border-bone dark:bg-ink-2 dark:text-bone"
            />
          </div>
        </div>

        <fieldset className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <legend className="text-sm font-medium text-fg">Available Equipment</legend>
            <div className="flex w-full gap-2 sm:w-auto">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectAll}
                className="h-10 flex-1 sm:flex-none"
              >
                Select All
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleSelectNone}
                className="h-10 flex-1 sm:flex-none"
              >
                Select None
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 rounded-none bg-surface-2 p-4 dark:bg-ink-2 sm:grid-cols-2">
            {HYROX_EXERCISES.map((exercise) => (
              <div key={exercise.id} className="flex items-center space-x-3 py-1">
                <Checkbox
                  id={`exercise-${exercise.id}`}
                  checked={selectedExercises.includes(exercise.id)}
                  onCheckedChange={(checked) => handleExerciseToggle(exercise.id, checked === true)}
                  className="h-5 w-5"
                />
                <label
                  htmlFor={`exercise-${exercise.id}`}
                  className="flex min-h-[44px] flex-1 cursor-pointer items-center text-sm font-medium text-fg"
                >
                  {exercise.name}
                </label>
              </div>
            ))}
          </div>

          <p className="text-xs text-fg-muted">Selected: {selectedExercises.length} exercises</p>
          <p className="text-xs text-fg-muted">
            Will use: {Math.min(exerciseCount, selectedExercises.length)} exercises
          </p>
        </fieldset>

        <FormErrorAlert error={error} />

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="submit"
            variant="solid"
            disabled={isLoading || selectedExercises.length === 0}
            className="h-12 flex-1 px-4 py-2"
          >
            {isLoading ? 'Generating...' : 'Generate Workout'}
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

      {isLoading && !workout && <HyroxLoadingSkeleton srLabel="Generating workout…" />}

      {workout && (
        <div
          role="status"
          aria-live="polite"
          aria-atomic="true"
          className="mt-8 space-y-4 rounded-none bg-surface-2 p-4 dark:bg-ink-2"
        >
          <div className="space-y-2">
            <p>{workout.rounds} rounds, do:</p>

            <div className="mt-4">
              <ul className="list-disc pl-5">
                {workout.exercises.map((exercise: DimensionedExercise, index: number) => (
                  <li key={index}>
                    {exercise.name}: {exercise.amountPerRound}{' '}
                    {exercise.unit === 'distance' ? 'm' : 'reps'}
                  </li>
                ))}
              </ul>
            </div>
            <p>
              Rest periods are automatically randomized between 30-120 seconds for optimal training
              variation.
            </p>
          </div>
          <div className="border-t-2 border-ink pt-4 dark:border-bone">
            <WorkoutShareMenu controller={share} variant="solid" />
          </div>
          <FeedbackWidget key={seed} />
        </div>
      )}
    </HyroxModalShell>
  )
}
