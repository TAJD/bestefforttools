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
import { ChoiceChips } from '@/components/ui/choice-chips'
import { FIELD_LABEL } from '@/components/ui/tool-panel'
import { Switch } from '@/components/ui/switch'
import { Button } from '@/components/ui/button'
import { FormErrorAlert } from '@/components/FormErrorAlert'
import { HyroxLoadingSkeleton, HyroxModalShell } from '@/components/hyrox/HyroxModalShell'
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
  const [includeRunning, setIncludeRunning] = useState<boolean>(() => initialIncludeRunning ?? true)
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
    setIncludeRunning(true)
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
          <ChoiceChips
            legend="Station to drill"
            size="sm"
            className="sm:col-span-2"
            options={HYROX_EXERCISES.map((exercise) => ({
              value: exercise.id,
              label: exercise.name,
            }))}
            value={selectedExercise.id}
            onChange={(id) =>
              setSelectedExercise(HYROX_EXERCISES.find((ex) => ex.id === id) || HYROX_EXERCISES[0])
            }
          />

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
        </div>

        <div className="space-y-4">
          <div>
            <label htmlFor="transition-race-distance" className={FIELD_LABEL}>
              Race distance — <span className="text-fg">{percentageRaceDistance}%</span>
            </label>
            <input
              id="transition-race-distance"
              type="range"
              min="10"
              max="150"
              step="5"
              value={percentageRaceDistance}
              onChange={(e) => setPercentageRaceDistance(Number(e.target.value))}
              className="h-11 w-full cursor-pointer accent-ink dark:accent-lime"
            />
          </div>

          <div className="flex items-center justify-between py-2">
            <label
              htmlFor="hyrox-transition-include-running"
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
                id="hyrox-transition-include-running"
                checked={includeRunning}
                onCheckedChange={setIncludeRunning}
              />
            </span>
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
              className="min-h-11 flex-1 border-2 border-ink bg-bone px-2 text-base text-fg dark:border-bone dark:bg-ink-2 md:text-sm"
              maxLength={60}
            />
            <Button
              type="button"
              variant="outline"
              onClick={handleSaveTemplate}
              disabled={!templateName.trim()}
              className="h-11 px-3 sm:w-auto"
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

        <HyroxModalActions>
          {workout && (
            <Button type="button" variant="ghost" onClick={handleReset} className="h-12 px-3">
              Reset
            </Button>
          )}
          <Button type="submit" disabled={isLoading} className="h-12 flex-1 px-4 py-2">
            {isLoading ? 'Generating…' : 'Generate Transition Workout'}
          </Button>
        </HyroxModalActions>
      </form>

      {isLoading && !workout && <HyroxLoadingSkeleton srLabel="Generating transition workout…" />}

      {workout && (
        <HyroxResult
          revealKey={workout}
          announcement={hyroxRoundsAnnouncement(workout.rounds, workout.exercises)}
          runnerSteps={hyroxRoundsSteps(workout.rounds, workout.exercises)}
          share={share}
          feedbackKey={seed}
          generatorId="hyrox-transition-modal"
          log={{
            tool: 'hyrox-transition',
            title: 'HYROX Transition Workout',
            summary: `${workout.rounds} rounds · ${workout.exercises.map((e) => e.name).join(', ')}`,
            minutes: Math.round(workout.totalTimeWithRest),
          }}
        >
          {generatedWith &&
            (generatedWith.exercise.id !== selectedExercise.id ||
              generatedWith.timeBoxValue !== selectedTimeBox.value ||
              generatedWith.percentageRaceDistance !== percentageRaceDistance ||
              generatedWith.includeRunning !== includeRunning) && (
              <p role="status" className="border-l-4 border-ink pl-3 text-sm dark:border-lime">
                Settings changed. Generate again to update this workout.
              </p>
            )}
          <HyroxRounds rounds={workout.rounds} exercises={workout.exercises} />
          <p className="text-sm text-fg-muted">
            About {Math.round(workout.totalTimeWithRest)} minutes in total, with{' '}
            {workout.restPeriodSeconds} seconds rest between rounds.
            {generatedWith && workout.totalTimeWithRest > generatedWith.timeBoxValue * 1.1 && (
              <>
                {' '}
                That is longer than your {generatedWith.timeBoxValue}-minute time box: at this race
                distance one round does not fit. Lower the race distance or turn off running.
              </>
            )}
          </p>
        </HyroxResult>
      )}
    </HyroxModalShell>
  )
}
