'use client'

import React, { useState } from 'react'

import { HYROX_EXERCISES, TIME_BOXES } from '@/lib/hyroxExerciseData'

import { HyroxExercise, TimeBox, HyroxWorkout, DimensionedExercise } from '../types/hyrox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { CountUp } from '@/components/CountUp'

const HyroxWorkoutGenerator: React.FC = () => {
  const [selectedExercise, setSelectedExercise] = useState<HyroxExercise>(HYROX_EXERCISES[0])
  const [selectedTimeBox, setSelectedTimeBox] = useState<TimeBox>(TIME_BOXES[0])
  const [percentageRaceDistance, setPercentageRaceDistance] = useState<number>(50)
  const [includeRunning, setIncludeRunning] = useState<boolean>(false)
  const [strictTransitions, setStrictTransitions] = useState<boolean>(true)
  const [workout, setWorkout] = useState<HyroxWorkout | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitError(null)
    setIsLoading(true)
    const config = {
      selectedTimeBox,
      selectedExercise,
      percentageRaceDistance: percentageRaceDistance / 100,
      includeRunning,
      strictTransitions,
    }

    try {
      const response = await fetch('/api/hyroxworkouts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(config),
      })

      if (!response.ok) {
        throw new Error('Failed to generate workout')
      }

      const data = await response.json()
      setWorkout(data)
    } catch (err) {
      console.error('Error generating workout:', err)
      setSubmitError(err instanceof Error ? err.message : 'Failed to generate workout')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl p-4">
      <div className="border-2 border-ink bg-surface p-6 shadow-brutal dark:border-bone">
        <div className="mb-6 flex items-center justify-between border-b-2 border-ink pb-4 dark:border-bone">
          <div>
            <div className="mb-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-fg-muted">
              / Hyrox · Race Prep
            </div>
            <h3 className="font-display text-2xl tracking-wide text-fg sm:text-3xl">
              Build your station
            </h3>
          </div>
          <span className="hidden font-mono text-[10px] uppercase tracking-widest text-lime sm:block">
            ● Live
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="hyrox-wg-exercise-select"
                className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-fg-muted"
              >
                Hyrox Exercise
              </label>
              <Select
                value={selectedExercise.id.toString()}
                onValueChange={(val) =>
                  setSelectedExercise(
                    HYROX_EXERCISES.find((ex) => ex.id === Number(val)) || HYROX_EXERCISES[0]
                  )
                }
              >
                <SelectTrigger id="hyrox-wg-exercise-select" className="w-full">
                  <SelectValue placeholder="Select Hyrox Exercise" />
                </SelectTrigger>
                <SelectContent>
                  {HYROX_EXERCISES.map((exercise) => (
                    <SelectItem key={exercise.id} value={exercise.id.toString()}>
                      {exercise.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label
                htmlFor="hyrox-wg-duration-select"
                className="mb-1 block font-mono text-[10px] font-semibold uppercase tracking-widest text-fg-muted"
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
                <SelectTrigger id="hyrox-wg-duration-select" className="w-full">
                  <SelectValue placeholder="Select Target Duration" />
                </SelectTrigger>
                <SelectContent>
                  {TIME_BOXES.map((timeBox) => (
                    <SelectItem key={timeBox.value} value={timeBox.value.toString()}>
                      {timeBox.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-4 border-2 border-ink bg-surface-2 p-4 dark:border-bone">
            <div>
              <label
                htmlFor="hyrox-wg-race-distance"
                className="mb-2 flex items-center justify-between font-mono text-[10px] font-semibold uppercase tracking-widest text-fg-muted"
              >
                Race Distance %
                <span className="font-mono text-lg text-fg">{percentageRaceDistance}</span>
              </label>
              <input
                id="hyrox-wg-race-distance"
                type="range"
                min="10"
                max="150"
                step="5"
                value={percentageRaceDistance}
                onChange={(e) => setPercentageRaceDistance(Number(e.target.value))}
                className="slider-brutal w-full accent-lime"
              />
            </div>

            <div className="flex items-center justify-between border-t-2 border-ink pt-4 dark:border-bone">
              <label
                htmlFor="hyrox-wg-include-running"
                className="font-mono text-xs font-semibold uppercase tracking-widest text-fg"
              >
                Include Running
              </label>
              <Switch
                id="hyrox-wg-include-running"
                checked={includeRunning}
                onCheckedChange={setIncludeRunning}
              />
            </div>

            <div className="flex items-center justify-between border-t-2 border-ink pt-4 dark:border-bone">
              <div className="flex flex-col">
                <label
                  htmlFor="hyrox-wg-strict-transitions"
                  className="font-mono text-xs font-semibold uppercase tracking-widest text-fg"
                >
                  Strict Transitions
                </label>
                <span className="mt-1 text-xs text-fg-muted">
                  {strictTransitions ? 'Adjacent exercises' : 'Any from the pool'}
                </span>
              </div>
              <Switch
                id="hyrox-wg-strict-transitions"
                checked={strictTransitions}
                onCheckedChange={setStrictTransitions}
              />
            </div>
          </div>

          {submitError && (
            <div role="alert" className="text-sm text-red-600 dark:text-red-400">
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            aria-busy={isLoading}
            className="flex w-full items-center justify-center gap-2 border-2 border-ink bg-ink px-4 py-4 font-display text-xl tracking-widest text-bone shadow-brutal transition hover:-translate-x-[2px] hover:-translate-y-[2px] hover:shadow-brutal-lg focus:outline-none focus:ring-2 focus:ring-lime focus:ring-offset-2 active:translate-x-0 active:translate-y-0 active:shadow-brutal disabled:cursor-not-allowed disabled:opacity-60 dark:border-bone dark:bg-lime dark:text-ink"
          >
            {isLoading ? 'GENERATING…' : 'GENERATE'}
            <span aria-hidden="true" className="font-mono text-lime dark:text-ink">
              ↗
            </span>
          </button>
        </form>

        {workout && (
          <div className="mt-8 border-2 border-ink bg-surface-2 p-6 dark:border-bone dark:bg-ink-2">
            <div className="font-mono text-[10px] uppercase tracking-widest text-lime">
              ▌ Station
            </div>
            <div className="mt-2 font-display text-3xl tracking-wide text-fg sm:text-4xl">
              <CountUp value={workout.rounds} /> Rounds
            </div>
            <ul className="mt-4 space-y-2">
              {workout.exercises.map((exercise: DimensionedExercise, index: number) => (
                <li
                  key={index}
                  className="flex items-center justify-between border-b border-ink/20 py-2 font-mono text-sm dark:border-bone/20"
                >
                  <span className="text-fg">{exercise.name}</span>
                  <span className="font-bold text-fg">
                    <CountUp value={exercise.amountPerRound} />{' '}
                    {exercise.unit === 'distance' ? 'm' : 'reps'}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  )
}

export default HyroxWorkoutGenerator
