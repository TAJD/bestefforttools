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

const HyroxWorkoutGenerator: React.FC = () => {
  const [selectedExercise, setSelectedExercise] = useState<HyroxExercise>(HYROX_EXERCISES[0])
  const [selectedTimeBox, setSelectedTimeBox] = useState<TimeBox>(TIME_BOXES[0])
  const [selectedRestPeriod, setSelectedRestPeriod] = useState<number>(60)
  const [percentageRaceDistance, setPercentageRaceDistance] = useState<number>(50)
  const [includeRunning, setIncludeRunning] = useState<boolean>(false)
  const [strictTransitions, setStrictTransitions] = useState<boolean>(true)
  const [workout, setWorkout] = useState<HyroxWorkout | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const config = {
      selectedTimeBox,
      selectedExercise,
      percentageRaceDistance: percentageRaceDistance / 100,
      selectedRestPeriod,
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
    }
  }

  return (
    <div className="mx-auto w-full max-w-2xl p-4">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-paynes dark:text-gray-200">
              Select Hyrox Exercise
            </label>
            <Select
              value={selectedExercise.id.toString()}
              onValueChange={(val) =>
                setSelectedExercise(
                  HYROX_EXERCISES.find((ex) => ex.id === Number(val)) || HYROX_EXERCISES[0]
                )
              }
            >
              <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
                <SelectValue placeholder="Select Hyrox Exercise" />
              </SelectTrigger>
              <SelectContent className="rounded-lg border border-verdigris bg-powder">
                {HYROX_EXERCISES.map((exercise) => (
                  <SelectItem
                    key={exercise.id}
                    value={exercise.id.toString()}
                    className="text-paynes"
                  >
                    {exercise.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-paynes dark:text-gray-200">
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
              <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
                <SelectValue placeholder="Select Target Duration" />
              </SelectTrigger>
              <SelectContent className="rounded-lg border border-verdigris bg-powder">
                {TIME_BOXES.map((timeBox) => (
                  <SelectItem
                    key={timeBox.value}
                    value={timeBox.value.toString()}
                    className="text-paynes"
                  >
                    {timeBox.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div>
            <label className="block text-sm font-medium text-paynes dark:text-gray-200">
              Select Rest Period (seconds)
            </label>
            <Select
              value={selectedRestPeriod.toString()}
              onValueChange={(val) => setSelectedRestPeriod(Number(val))}
            >
              <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
                <SelectValue placeholder="Select Rest Period" />
              </SelectTrigger>
              <SelectContent className="rounded-lg border border-verdigris bg-powder">
                {[30, 45, 60, 75, 90, 105, 120].map((period) => (
                  <SelectItem key={period} value={period.toString()} className="text-paynes">
                    {period} seconds
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-paynes dark:text-gray-200">
              Race Distance Percentage ({percentageRaceDistance}%)
            </label>
            <input
              type="range"
              min="10"
              max="150"
              step="5"
              value={percentageRaceDistance}
              onChange={(e) => setPercentageRaceDistance(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-paynes dark:text-gray-200">
              Include Running
            </label>
            <Switch
              checked={includeRunning}
              onCheckedChange={setIncludeRunning}
              className="w-20 rounded border bg-paynes p-2 text-sm text-white dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex flex-col">
              <label className="text-sm font-medium text-paynes dark:text-gray-200">
                Strict Transitions
              </label>
              <span className="text-xs text-gray-600 dark:text-gray-400">
                {strictTransitions 
                  ? "Uses adjacent exercises (previous/next)" 
                  : "Uses any exercises from the pool"}
              </span>
            </div>
            <Switch
              checked={strictTransitions}
              onCheckedChange={setStrictTransitions}
              className="w-20 rounded border bg-paynes p-2 text-sm text-white dark:border-gray-600 dark:bg-gray-700 dark:text-white"
            />
          </div>
        </div>

        <button
          type="submit"
          className="mb-4 w-full rounded-lg bg-paynes px-4 py-2 text-powder hover:bg-paynes/90 focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2"
        >
          Generate Workout
        </button>
      </form>

      {workout && (
        <div className="mt-8 space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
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
              Then rest <strong>{selectedRestPeriod} seconds</strong> before starting the next
              round.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

export default HyroxWorkoutGenerator
