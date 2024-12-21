'use client'

import React, { useState, useEffect, useCallback } from 'react'

import {
  generateWorkout,
  WorkoutFocus,
  WorkoutType,
  GeneratedWorkout,
  WORKOUT_CONFIG,
} from '@/lib/workoutGenerator'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

const WorkoutGenerator: React.FC = () => {
  const [focus, setFocus] = useState<WorkoutFocus>(
    WORKOUT_CONFIG.focusOptions[0].value as WorkoutFocus
  )
  const [type, setType] = useState<WorkoutType>(WORKOUT_CONFIG.typeOptions[0].value as WorkoutType)
  const [targetTime, setTargetTime] = useState(WORKOUT_CONFIG.timeOptions[1].value) // Default to medium
  const [workout, setWorkout] = useState<GeneratedWorkout | null>(null)

  const generateNewWorkout = useCallback(() => {
    const config = {
      focus,
      type,
      // If totalreps type, use the number directly as target, otherwise convert minutes to seconds
      targetTime: type === 'totalreps' ? targetTime : targetTime * 60,
    }
    setWorkout(generateWorkout(config))
  }, [focus, type, targetTime])

  // Add useEffect to generate workout when options change
  useEffect(() => {
    generateNewWorkout()
  }, [generateNewWorkout])

  return (
    <div className="rounded-xl bg-white p-4 shadow-lg dark:bg-gray-800">
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Select value={focus} onValueChange={(val) => setFocus(val as WorkoutFocus)}>
          <SelectTrigger className="rounded-lg text-paynes w-full dark:border-gray-600 dark:bg-gray-700">
            <SelectValue placeholder="Select Focus" />
          </SelectTrigger>
          <SelectContent className="rounded-lg bg-powder border border-verdigris">
            {WORKOUT_CONFIG.focusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-paynes">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={type} onValueChange={(val) => setType(val as WorkoutType)}>
          <SelectTrigger className="rounded-lg text-paynes w-full dark:border-gray-600 dark:bg-gray-700">
            <SelectValue placeholder="Select Workout Type" className=""/>
          </SelectTrigger>
          <SelectContent className="rounded-lg bg-powder border border-verdigris">
            {WORKOUT_CONFIG.typeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-paynes">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={targetTime.toString()} onValueChange={(val) => setTargetTime(Number(val))}>
          <SelectTrigger className="rounded-lg text-paynes w-full dark:border-gray-600 dark:bg-gray-700">
            <SelectValue placeholder="Select Time/Reps" />
          </SelectTrigger>
          <SelectContent className="rounded-lg bg-powder border border-verdigris">
            {type === 'totalreps'
              ? WORKOUT_CONFIG.totalRepsOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value.toString()} className="text-paynes">
                    {option.label}
                  </SelectItem>
                ))
              : WORKOUT_CONFIG.timeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value.toString()} className="text-paynes">
                    {option.label}
                  </SelectItem>
                ))}
          </SelectContent>
        </Select>
      </div>

      {workout && (
        <div className="space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
          <div className="text-lg font-bold dark:text-white">
            {type === 'totalreps'
              ? `Complete ${targetTime} total reps/calories:`
              : `${workout.rounds} Rounds For Time:`}
          </div>
          <ul className="space-y-2">
            {workout.movements.map((movement, index) => {
              const Icon = movement.exercise.icon
              const isCalories = movement.exercise.modality === 'calories'
              const unit = isCalories ? 'calories' : 'reps'
              return (
                <li key={index} className="flex items-center gap-3 dark:text-gray-200">
                  <Icon className="text-primary-500 dark:text-primary-400 h-5 w-5" />
                  <span>
                    {movement.units} {unit} {movement.exercise.name}
                  </span>
                </li>
              )
            })}
          </ul>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            Estimated time: {Math.round(workout.estimatedTime / 60)} minutes
          </div>
        </div>
      )}
    </div>
  )
}

export default WorkoutGenerator
