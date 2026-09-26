'use client'

import { hyroxGeneratorFooterUrl } from '@/lib/hyroxShareFooter'
import React, { useCallback, useEffect, useState } from 'react'
import { Bookmark, Trash2 } from 'lucide-react'

import { HYROX_EXERCISES, TIME_BOXES } from '@/lib/hyroxExerciseData'
import { generateHyroxTransitionWorkout } from '@/lib/hyroxWorkoutGenerator'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import { encodeTransitionSetup } from '@/lib/hyroxTransitionShareLink'
import {
  loadTemplates,
  removeTemplate,
  saveTemplate,
  type HyroxTransitionTemplate,
} from '@/lib/hyroxTemplates'
import type { ShareSpec } from '@/lib/sharePayload'
import { useWorkoutShare } from '@/lib/useWorkoutShare'
import { HyroxExercise, TimeBox, HyroxWorkout, DimensionedExercise } from '../types/hyrox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { FormErrorAlert } from '@/components/FormErrorAlert'
import { HyroxLoadingSkeleton, HyroxModalShell } from '@/components/hyrox/HyroxModalShell'
import {
  useAutogenerateFromSeed,
  useHyroxSeedState,
} from '@/components/hyrox/useHyroxSeedAutogenerate'
import { WorkoutShareMenu } from '@/components/WorkoutShareMenu'

interface HyroxTransitionModalProps {
  isOpen: boolean
  onClose: () => void
  initialExerciseId?: number
  initialTimeBoxValue?: number
  initialPercentageRaceDistance?: number
  initialIncludeRunning?: boolean
  initialSeed?: string
  triggerRef?: React.RefObject<HTMLElement | null>
}

export const HyroxTransitionModal: React.FC<HyroxTransitionModalProps> = ({
  isOpen,
  onClose,
  initialExerciseId,
  initialTimeBoxValue,
  initialPercentageRaceDistance,
  initialIncludeRunning,
  initialSeed,
  triggerRef,
}) => {
  const [selectedExercise, setSelectedExercise] = useState<HyroxExercise>(
    () => HYROX_EXERCISES.find((e) => e.id === initialExerciseId) ?? HYROX_EXERCISES[0]
  )
  const [selectedTimeBox, setSelectedTimeBox] = useState<TimeBox>(
    () => TIME_BOXES.find((t) => t.value === initialTimeBoxValue) ?? TIME_BOXES[0]
  )
  const [percentageRaceDistance, setPercentageRaceDistance] = useState<number>(
    () => initialPercentageRaceDistance ?? 50
  )
  const [includeRunning, setIncludeRunning] = useState<boolean>(
    () => initialIncludeRunning ?? false
  )
  const [workout, setWorkout] = useState<HyroxWorkout | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [error, setError] = useState<string | null>(null)
  const [templates, setTemplates] = useState<HyroxTransitionTemplate[]>([])
  const [templateName, setTemplateName] = useState<string>('')
  const { seed, setSeed, pendingSeed, setPendingSeed } = useHyroxSeedState(initialSeed)
  const [generatedWith, setGeneratedWith] = useState<{
    exercise: HyroxExercise
    timeBoxValue: number
    percentageRaceDistance: number
    includeRunning: boolean
  } | null>(null)

  useEffect(() => {
    if (!isOpen) return
    /* eslint-disable react-hooks/set-state-in-effect */
    setTemplates(loadTemplates())
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [isOpen])

  const handleSaveTemplate = () => {
    const name = templateName.trim()
    if (!name) return
    saveTemplate({
      name,
      exerciseId: selectedExercise.id,
      timeBoxValue: selectedTimeBox.value,
      percentageRaceDistance,
      includeRunning,
    })
    setTemplates(loadTemplates())
    setTemplateName('')
  }

  const handleLoadTemplate = (id: string) => {
    const tpl = templates.find((t) => t.id === id)
    if (!tpl) return
    const ex = HYROX_EXERCISES.find((e) => e.id === tpl.exerciseId) ?? HYROX_EXERCISES[0]
    const tb = TIME_BOXES.find((t) => t.value === tpl.timeBoxValue) ?? TIME_BOXES[0]
    setSelectedExercise(ex)
    setSelectedTimeBox(tb)
    setPercentageRaceDistance(tpl.percentageRaceDistance)
    setIncludeRunning(tpl.includeRunning)
    setWorkout(null)
  }

  const handleRemoveTemplate = (id: string) => {
    setTemplates(removeTemplate(id))
  }

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault()
    setError(null)
    setIsLoading(true)

    const config = {
      selectedTimeBox,
      selectedExercise,
      percentageRaceDistance: percentageRaceDistance / 100,
      includeRunning,
      strictTransitions: true, // Always true for transition workouts
      ...(pendingSeed ? { seed: pendingSeed } : {}),
    }

    try {
      const resolvedSeed = isValidSeed(config.seed) ? config.seed : makeSeed()
      const data: HyroxWorkout & { seed?: string } = {
        ...generateHyroxTransitionWorkout({
          selectedTimeBox: config.selectedTimeBox,
          selectedHyroxExercise: config.selectedExercise,
          percentageRaceDistance: config.percentageRaceDistance,
          running: config.includeRunning,
          strictTransitions: config.strictTransitions,
          rng: rngFromSeed(resolvedSeed),
        }),
        seed: resolvedSeed,
      }
      setWorkout(data)
      setGeneratedWith({
        exercise: config.selectedExercise,
        timeBoxValue: config.selectedTimeBox.value,
        percentageRaceDistance,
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
    setSelectedExercise(HYROX_EXERCISES[0])
    setSelectedTimeBox(TIME_BOXES[0])
    setPercentageRaceDistance(50)
    setIncludeRunning(false)
  }

  const buildShareSpec = useCallback((): ShareSpec | null => {
    if (!workout || !generatedWith) return null
    const {
      exercise,
      timeBoxValue,
      percentageRaceDistance: pct,
      includeRunning: running,
    } = generatedWith
    const eyebrow = `${exercise.name} · ${timeBoxValue} min · ${pct}%${running ? ' · running' : ''}`
    const rows = workout.exercises.map((ex: DimensionedExercise) => ({
      primary: ex.unit === 'distance' ? `${ex.amountPerRound}m` : `${ex.amountPerRound} reps`,
      secondary: ex.name,
    }))
    const headline = `${workout.rounds} rounds · ${rows.length} exercises`
    const setupQs = encodeTransitionSetup({
      exerciseId: exercise.id,
      timeBoxValue,
      percentageRaceDistance: pct,
      includeRunning: running,
      ...(seed ? { seed } : {}),
    })
    const footerUrl = hyroxGeneratorFooterUrl(setupQs)
    return {
      card: {
        badge: 'TRANSITION',
        eyebrow,
        headline,
        // No footnote — headline already says "<rounds> rounds".
        footerUrl,
        footerPill: seed ? `Seed ${seed}` : undefined,
        rows,
      },
      textHeader: `HYROX Transition · ${eyebrow}`,
      buildLink: () => `${window.location.origin}/hyrox-workout-generator?${setupQs}`,
      fileStem: `ironvolume-hyrox-transition-${exercise.id}-${seed ?? Date.now()}`,
    }
  }, [workout, generatedWith, seed])

  const share = useWorkoutShare(buildShareSpec)

  useAutogenerateFromSeed(isOpen, initialSeed, () => void handleSubmit())

  return (
    <HyroxModalShell
      isOpen={isOpen}
      onClose={onClose}
      title="HYROX Transition Workout Generator"
      description="Simulate race-day transitions around a chosen HYROX station."
      maxWidth="max-w-2xl"
      triggerRef={triggerRef}
    >
      <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="transition-exercise-select"
              className="block text-sm font-medium text-fg"
            >
              Select HYROX Exercise
            </label>
            <Select
              value={selectedExercise.id.toString()}
              onValueChange={(val) =>
                setSelectedExercise(
                  HYROX_EXERCISES.find((ex) => ex.id === Number(val)) || HYROX_EXERCISES[0]
                )
              }
            >
              <SelectTrigger
                id="transition-exercise-select"
                className="h-12 w-full rounded-none text-fg dark:border-bone dark:bg-ink-2"
              >
                <SelectValue placeholder="Select HYROX Exercise" />
              </SelectTrigger>
              <SelectContent className="rounded-none border border-ink bg-bone">
                {HYROX_EXERCISES.map((exercise) => (
                  <SelectItem key={exercise.id} value={exercise.id.toString()} className="text-fg">
                    {exercise.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label
              htmlFor="transition-duration-select"
              className="block text-sm font-medium text-fg"
            >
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
                id="transition-duration-select"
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
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="transition-race-distance" className="block text-sm font-medium text-fg">
              Race Distance Percentage ({percentageRaceDistance}%)
            </label>
            <input
              id="transition-race-distance"
              type="range"
              min="10"
              max="150"
              step="5"
              value={percentageRaceDistance}
              onChange={(e) => setPercentageRaceDistance(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <label
              htmlFor="hyrox-transition-include-running"
              className="flex min-h-[44px] cursor-pointer items-center text-sm font-medium text-fg"
            >
              Include Running
            </label>
            <Switch
              id="hyrox-transition-include-running"
              checked={includeRunning}
              onCheckedChange={setIncludeRunning}
              className="h-8 w-20 rounded border bg-ink p-2 text-sm text-bone dark:border-bone dark:bg-ink-2 dark:text-bone"
            />
          </div>
        </div>

        <div className="space-y-2 border-t-2 border-ink pt-4 dark:border-bone">
          <label className="block font-mono text-xs font-bold uppercase tracking-widest text-fg-muted">
            Templates
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={templateName}
              onChange={(e) => setTemplateName(e.target.value)}
              placeholder="e.g. Wall Ball test set…"
              aria-label="Template name"
              autoComplete="off"
              spellCheck={false}
              className="h-10 flex-1 border-2 border-ink bg-bone px-2 text-sm text-fg dark:border-bone dark:bg-ink-2"
              maxLength={60}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveTemplate}
              disabled={!templateName.trim()}
              className="h-10 px-3 sm:w-auto"
            >
              <Bookmark className="h-4 w-4" aria-hidden="true" /> Save
            </Button>
          </div>
          {templates.length > 0 && (
            <ul className="space-y-1 pt-1">
              {templates.map((tpl) => {
                const ex = HYROX_EXERCISES.find((e) => e.id === tpl.exerciseId)
                const tb = TIME_BOXES.find((t) => t.value === tpl.timeBoxValue)
                return (
                  <li
                    key={tpl.id}
                    className="flex items-center justify-between gap-2 border-2 border-ink bg-bone p-2 dark:border-bone dark:bg-ink-2"
                  >
                    <button
                      type="button"
                      onClick={() => handleLoadTemplate(tpl.id)}
                      className="flex-1 text-left"
                    >
                      <div className="font-medium text-fg">{tpl.name}</div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                        {ex?.name ?? '?'} · {tb?.label ?? '?'} · {tpl.percentageRaceDistance}%
                        {tpl.includeRunning ? ' · running' : ''}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRemoveTemplate(tpl.id)}
                      className="p-1 text-fg-muted hover:text-danger-text"
                      aria-label={`Remove template ${tpl.name}`}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </div>

        <FormErrorAlert error={error} />

        <div className="flex flex-col gap-3 sm:flex-row">
          <Button
            type="submit"
            variant="solid"
            disabled={isLoading}
            className="h-12 flex-1 px-4 py-2"
          >
            {isLoading ? 'Generating...' : 'Generate Transition Workout'}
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

      {isLoading && !workout && <HyroxLoadingSkeleton srLabel="Generating transition workout…" />}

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
