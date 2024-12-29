'use client'

import React, { useState } from 'react'
import { HYROX_EXERCISES, TIME_BOXES, generateHyroxTransitionWorkout } from '../lib/hyroxWorkoutGenerator'
import { HyroxExercise, TimeBox, HyroxWorkout } from '../types/hyrox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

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
    <div className="rounded-xl bg-white p-4 shadow-lg dark:bg-gray-800">
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Select value={selectedExercise.id.toString()} 
                onValueChange={(val) => setSelectedExercise(
                  HYROX_EXERCISES.find(ex => ex.id === Number(val)) || HYROX_EXERCISES[0]
                )}>
          <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
            <SelectValue placeholder="Select Hyrox Exercise" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border border-verdigris bg-powder">
            {HYROX_EXERCISES.map((exercise) => (
              <SelectItem key={exercise.id} value={exercise.id.toString()} className="text-paynes">
                {exercise.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={selectedTimeBox.value.toString()} 
                onValueChange={(val) => setSelectedTimeBox(
                  TIME_BOXES.find(tb => tb.value === Number(val)) || TIME_BOXES[0]
                )}>
          <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
            <SelectValue placeholder="Select Duration" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border border-verdigris bg-powder">
            {TIME_BOXES.map((timeBox) => (
              <SelectItem key={timeBox.value} value={timeBox.value.toString()} className="text-paynes">
                {timeBox.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <div className="flex flex-col space-y-2">
          <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
            Race Distance ({percentageRaceDistance}%)
          </label>
          <input
            type="range"
            min="30"
            max="150"
            step="10"
            value={percentageRaceDistance}
            onChange={(e) => setPercentageRaceDistance(Number(e.target.value))}
            className="w-full"
          />
        </div>
      </div>

      <div className="mb-4 flex items-center space-x-2">
        <input
          type="checkbox"
          checked={includeRunning}
          onChange={(e) => setIncludeRunning(e.target.checked)}
          className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
        />
        <label className="text-sm font-medium text-gray-700 dark:text-gray-300">
          Include Running
        </label>
      </div>

      <button
        onClick={handleSubmit}
        className="mb-4 w-full rounded-lg px-4 py-2 bg-paynes text-powder hover:bg-paynes/90 focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2"
      >
        Generate Workout
      </button>

      {workout && (
        <div className="space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
          <div className="text-lg font-bold dark:text-white">
            {workout.rounds} Rounds:
          </div>
          <ul className="space-y-2">
            {workout.exercises.map((exercise, index) => (
              <li key={index} className="flex items-center gap-3 dark:text-gray-200">
                <span>
                  {exercise.name}: {Math.round(exercise.amountPerRound)} {exercise.unit === 'distance' ? 'm' : 'reps'}
                </span>
              </li>
            ))}
          </ul>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Estimated time: {Math.round(workout.totalTimeRound)} minutes
          </div>
        </div>
      )}
    </div>
  )
}

export default HyroxWorkoutGenerator
