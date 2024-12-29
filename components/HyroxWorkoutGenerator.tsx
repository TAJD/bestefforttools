'use client'

import React, { useState } from 'react'
import { HYROX_EXERCISES, TIME_BOXES, generateHyroxTransitionWorkout } from '../lib/hyroxWorkoutGenerator'
import { HyroxExercise, TimeBox, HyroxWorkout } from '../types/hyrox'

const HyroxWorkoutGenerator: React.FC = () => {
  const [selectedExercise, setSelectedExercise] = useState<HyroxExercise>(HYROX_EXERCISES[0])
  const [selectedTimeBox, setSelectedTimeBox] = useState<TimeBox>(TIME_BOXES[0])
  const [percentageRaceDistance, setPercentageRaceDistance] = useState<number>(50)
  const [includeRunning, setIncludeRunning] = useState<boolean>(false)
  const [workout, setWorkout] = useState<HyroxWorkout | null>(null)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const generatedWorkout = generateHyroxTransitionWorkout(
      selectedTimeBox,
      selectedExercise,
      percentageRaceDistance / 100,
      includeRunning
    )
    setWorkout(generatedWorkout)
  }

  return (
    <div className="mx-auto w-full max-w-2xl p-4">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700">Select Hyrox Exercise</label>
            <select
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={selectedExercise.id}
              onChange={(e) =>
                setSelectedExercise(
                  HYROX_EXERCISES.find((ex) => ex.id === Number(e.target.value)) ||
                    HYROX_EXERCISES[0]
                )
              }
            >
              {HYROX_EXERCISES.map((exercise) => (
                <option key={exercise.id} value={exercise.id}>
                  {exercise.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">Workout Duration</label>
            <select
              className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500"
              value={selectedTimeBox.value}
              onChange={(e) =>
                setSelectedTimeBox(
                  TIME_BOXES.find((tb) => tb.value === Number(e.target.value)) || TIME_BOXES[0]
                )
              }
            >
              {TIME_BOXES.map((timeBox) => (
                <option key={timeBox.value} value={timeBox.value}>
                  {timeBox.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Race Distance Percentage ({percentageRaceDistance}%)
            </label>
            <input
              type="range"
              min="10"
              max="100"
              value={percentageRaceDistance}
              onChange={(e) => setPercentageRaceDistance(Number(e.target.value))}
              className="w-full"
            />
          </div>

          <div className="flex items-center">
            <input
              type="checkbox"
              checked={includeRunning}
              onChange={(e) => setIncludeRunning(e.target.checked)}
              className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label className="ml-2 block text-sm text-gray-700">Include Running</label>
          </div>
        </div>

        <button
          type="submit"
          className="flex w-full justify-center rounded-md border border-transparent bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          Generate Workout
        </button>
      </form>

      {workout && (
        <div className="mt-8 rounded-lg bg-white p-4 shadow">
          <h2 className="mb-4 text-lg font-semibold">Generated Workout</h2>
          <div className="space-y-2">
            <p>Approximate time: {workout.totalTimeRound.toFixed(1)} minutes</p>
            <p>Rounds: {workout.rounds}</p>
            <div className="mt-4">
              <h3 className="mb-2 font-medium">Exercises per Round:</h3>
              <ul className="list-disc pl-5">
                {workout.exercises.map((exercise: any, index: number) => (
                  <li key={index}>
                    {exercise.name}: {exercise.amountPerRound}{' '}
                    {exercise.unit === 'distance' ? 'm' : 'reps'}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default HyroxWorkoutGenerator
