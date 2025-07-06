'use client'

import React, { useState, useCallback } from 'react'
import * as Icons from 'lucide-react'

import { WORKOUT_CONFIG } from '@/lib/workoutConstants'

import { Equipment, WorkoutFocus, WorkoutType, GeneratedWorkout } from '@/types/workouts'

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'

import { Checkbox } from '@/components/ui/checkbox'
import { ChevronDown, ChevronUp } from 'lucide-react'

const iconMap: Record<string, Icons.LucideIcon> = {
  'arrow-down-up': Icons.ArrowDownUp,
  'arrow-left-right': Icons.ArrowLeftRight,
  dumbbell: Icons.Dumbbell,
  waves: Icons.Waves,
  bike: Icons.Bike,
  'mountain-snow': Icons.MountainSnow,
}

const IconComponent = ({ iconName }: { iconName: string }) => {
  const Icon = iconMap[iconName] || Icons.HelpCircle
  return <Icon className="text-primary-500 dark:text-primary-400 h-5 w-5" />
}

const WorkoutGenerator: React.FC = () => {
  const [focus, setFocus] = useState<WorkoutFocus>(
    WORKOUT_CONFIG.focusOptions[0].value as WorkoutFocus
  )
  const [type, setType] = useState<WorkoutType>(WORKOUT_CONFIG.typeOptions[0].value as WorkoutType)
  const [targetTime, setTargetTime] = useState<number>(WORKOUT_CONFIG.timeOptions[1].value)
  const [workout, setWorkout] = useState<GeneratedWorkout | null>(null)
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment[]>(
    WORKOUT_CONFIG.equipmentOptions.map((option) => option.value)
  )
  const [showEquipment, setShowEquipment] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const generateNewWorkout = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault()
      setIsLoading(true)
      setError(null)

      const config = {
        focus,
        type,
        targetTime: type === 'totalreps' ? targetTime : targetTime * 60,
        availableEquipment: selectedEquipment,
      }

      try {
        const response = await fetch('/api/workouts', {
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
        console.log('Generated workout:', data)
        setWorkout(data)
      } catch (err) {
        setError('Failed to generate workout. Please try again.')
        console.error('Error generating workout:', err)
      } finally {
        setIsLoading(false)
      }
    },
    [focus, type, targetTime, selectedEquipment]
  )

  return (
    <div className="rounded-xl bg-white p-4 shadow-lg dark:bg-gray-800">
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <Select
          value={focus}
          onValueChange={(val) => {
            setFocus(val as WorkoutFocus)
            setWorkout(null)
          }}
        >
          <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
            <SelectValue placeholder="Select Focus" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border border-verdigris bg-powder">
            {WORKOUT_CONFIG.focusOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-paynes">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={type}
          onValueChange={(val) => {
            const newType = val as WorkoutType
            setType(newType)
            // Update targetTime based on new workout type
            if (newType === 'totalreps') {
              setTargetTime(WORKOUT_CONFIG.totalRepsOptions[0].value)
            } else if (newType === '21-15-9') {
              setTargetTime(WORKOUT_CONFIG.timeOptions[1].value) // Time doesn't matter for 21-15-9, but set a reasonable default
            } else {
              setTargetTime(WORKOUT_CONFIG.timeOptions[1].value)
            }
            setWorkout(null)
          }}
        >
          <SelectTrigger className="w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
            <SelectValue placeholder="Select Workout Type" className="" />
          </SelectTrigger>
          <SelectContent className="rounded-lg border border-verdigris bg-powder">
            {WORKOUT_CONFIG.typeOptions.map((option) => (
              <SelectItem key={option.value} value={option.value} className="text-paynes">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select
          value={targetTime.toString()}
          onValueChange={(val) => {
            setTargetTime(Number(val))
            setWorkout(null)
          }}
          disabled={type === '21-15-9'}
        >
          <SelectTrigger
            className={`w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700 ${
              type === '21-15-9' ? 'cursor-not-allowed opacity-50' : ''
            }`}
          >
            <SelectValue
              placeholder={type === '21-15-9' ? 'Fixed rep scheme (21-15-9)' : 'Select Time/Reps'}
            />
          </SelectTrigger>
          <SelectContent className="rounded-lg border border-verdigris bg-powder">
            {type === 'totalreps'
              ? WORKOUT_CONFIG.totalRepsOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value.toString()}
                    className="text-paynes"
                  >
                    {option.label}
                  </SelectItem>
                ))
              : WORKOUT_CONFIG.timeOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value.toString()}
                    className="text-paynes"
                  >
                    {option.label}
                  </SelectItem>
                ))}
          </SelectContent>
        </Select>
      </div>

      <div className="mb-4">
        <button
          onClick={() => setShowEquipment(!showEquipment)}
          className="flex items-center gap-2 text-sm font-medium hover:text-gray-700"
        >
          {showEquipment ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          Available Equipment ({selectedEquipment.length})
        </button>

        {showEquipment && (
          <div className="mt-2 rounded-lg border border-gray-100 bg-gray-50 p-4 dark:border-gray-600 dark:bg-gray-700/50">
            <div className="flex flex-wrap gap-4">
              {WORKOUT_CONFIG.equipmentOptions.map((equipment) => (
                <div key={equipment.value} className="flex items-center space-x-2">
                  <Checkbox
                    id={equipment.value}
                    checked={selectedEquipment.includes(equipment.value)}
                    onCheckedChange={(checked) => {
                      setSelectedEquipment((prev) =>
                        checked
                          ? [...prev, equipment.value]
                          : prev.filter((item) => item !== equipment.value)
                      )
                      setWorkout(null)
                    }}
                  />
                  <label htmlFor={equipment.value} className="text-sm">
                    {equipment.label}
                  </label>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <button
        onClick={generateNewWorkout}
        className="mb-4 w-full rounded-lg bg-paynes px-4 py-2 text-powder hover:bg-paynes/90 focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2"
      >
        Generate Workout
      </button>

      {error && (
        <div className="mb-4 rounded-lg bg-red-50 p-4 text-red-600 dark:bg-red-900/50 dark:text-red-400">
          {error}
        </div>
      )}

      {isLoading ? (
        <div className="space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
          <div className="text-lg font-bold dark:text-white">Generating workout...</div>
        </div>
      ) : (
        workout && (
          <div className="space-y-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-700">
            <div className="text-lg font-bold dark:text-white">
              {type === 'totalreps'
                ? `Complete ${targetTime} total reps/calories:`
                : type === '21-15-9'
                  ? '21-15-9 For Time:'
                  : `${workout.rounds} Rounds For Time:`}
            </div>
            {type === '21-15-9' ? (
              <div className="space-y-4">
                {[21, 15, 9].map((repCount, roundIndex) => (
                  <div key={roundIndex} className="space-y-2">
                    <div className="text-md font-semibold dark:text-gray-300">
                      Round {roundIndex + 1}: {repCount} reps each
                    </div>
                    <ul className="ml-4 space-y-1">
                      {workout.movements.map((movement, index) => (
                        <li key={index} className="flex items-center gap-3 dark:text-gray-200">
                          <IconComponent iconName={movement.exercise.icon} />
                          <span>{movement.exercise.name}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            ) : (
              <ul className="space-y-2">
                {workout.movements.map((movement, index) => {
                  const isCalories = movement.exercise.modality === 'calories'
                  const unit = isCalories ? 'calories' : 'reps'
                  return (
                    <li key={index} className="flex items-center gap-3 dark:text-gray-200">
                      <IconComponent iconName={movement.exercise.icon} />
                      <span>
                        {movement.units} {unit} {movement.exercise.name}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}
            <div className="text-sm text-gray-600 dark:text-gray-400">
              Estimated time: {Math.round(workout.estimatedTime / 60)} minutes
            </div>
          </div>
        )
      )}
    </div>
  )
}

export default WorkoutGenerator
