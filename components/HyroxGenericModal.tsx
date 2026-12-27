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
import { ChoiceChips } from '@/components/ui/choice-chips'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { FormErrorAlert } from '@/components/FormErrorAlert'
import { HyroxLoadingSkeleton, HyroxModalShell } from '@/components/hyrox/HyroxModalShell'
import { StationPicker } from '@/components/hyrox/StationPicker'
import {
  HyroxModalActions,
  HyroxResult,
  HyroxRounds,
  hyroxRoundsAnnouncement,
  hyroxRoundsSteps,
} from '@/components/hyrox/HyroxResult'
import {
  useAutogenerateFromSeed,
  useHyroxSeedState,
} from '@/components/hyrox/useHyroxSeedAutogenerate'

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

const restNote = (workout: HyroxWorkout) =>
  `Rest ${workout.restPeriodSeconds} seconds between rounds`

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
        footnote: restNote(workout),
        footerUrl,
        footerPill: seed ? `Seed ${seed}` : undefined,
      },
      textHeader: `HYROX Generic · ${eyebrow}`,
      textFooter: restNote(workout),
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
          <ChoiceChips
            legend="Target Duration"
            options={TIME_BOXES.map((tb) => ({
              value: tb.value,
              label: tb.label.replace(' minutes', ' min'),
            }))}
            value={selectedTimeBox.value}
            onChange={(v) =>
              setSelectedTimeBox(TIME_BOXES.find((tb) => tb.value === v) || TIME_BOXES[0])
            }
          />

          <ChoiceChips
            legend="Number of Exercises"
            options={[2, 3, 4, 5, 6].map((count) => ({ value: count, label: String(count) }))}
            value={exerciseCount}
            onChange={setExerciseCount}
          />

          <div className="flex items-center justify-between py-2">
            <label
              htmlFor="hyrox-generic-include-running"
              className="flex min-h-[44px] cursor-pointer items-center text-sm font-medium text-fg"
            >
              Include Running
            </label>
            <span className="flex items-center gap-2">
              <span
                aria-hidden="true"
                className="w-7 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted"
              >
                {includeRunning ? 'On' : 'Off'}
              </span>
              <Switch
                id="hyrox-generic-include-running"
                checked={includeRunning}
                onCheckedChange={setIncludeRunning}
              />
            </span>
          </div>
        </div>

        <StationPicker
          legend="Stations"
          idPrefix="exercise"
          selectedIds={selectedExercises}
          onToggle={handleExerciseToggle}
          actions={
            <div className="flex gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSelectAll}
                className="min-h-[44px]"
              >
                Select all
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleSelectNone}
                className="min-h-[44px]"
              >
                Select none
              </Button>
            </div>
          }
          footer={
            <p className="text-xs text-fg-muted">
              Selected: {selectedExercises.length} exercises · Will use:{' '}
              {Math.min(exerciseCount, selectedExercises.length)} exercises
            </p>
          }
        />

        <FormErrorAlert error={error} />

        <HyroxModalActions>
          {workout && (
            <Button type="button" variant="ghost" onClick={handleReset} className="h-12 px-3">
              Reset
            </Button>
          )}
          <Button
            type="submit"
            disabled={isLoading || selectedExercises.length === 0}
            className="h-12 flex-1 px-4 py-2"
          >
            {isLoading ? 'Generating…' : 'Generate Workout'}
          </Button>
        </HyroxModalActions>
      </form>

      {isLoading && !workout && <HyroxLoadingSkeleton srLabel="Generating workout…" />}

      {workout && (
        <HyroxResult
          revealKey={workout}
          announcement={hyroxRoundsAnnouncement(workout.rounds, workout.exercises)}
          runnerSteps={hyroxRoundsSteps(workout.rounds, workout.exercises)}
          share={share}
          feedbackKey={seed}
          generatorId="hyrox-generic-modal"
          log={{
            tool: 'hyrox-generic',
            title: 'HYROX Generic Workout',
            summary: `${workout.rounds} rounds · ${workout.exercises.map((e) => e.name).join(', ')}`,
            minutes: Math.round(workout.totalTimeWithRest),
          }}
        >
          {generatedWith &&
            (generatedWith.timeBoxValue !== selectedTimeBox.value ||
              generatedWith.exerciseCount !== exerciseCount ||
              generatedWith.includeRunning !== includeRunning) && (
              <p role="status" className="border-l-4 border-ink pl-3 text-sm dark:border-lime">
                Settings changed. Generate again to update this workout.
              </p>
            )}
          <HyroxRounds rounds={workout.rounds} exercises={workout.exercises} />
          <p className="text-sm text-fg-muted">
            {restNote(workout)}. About {Math.round(workout.totalTimeWithRest)} minutes in total. Cut
            the rest shorter as you get fitter.
          </p>
        </HyroxResult>
      )}
    </HyroxModalShell>
  )
}
