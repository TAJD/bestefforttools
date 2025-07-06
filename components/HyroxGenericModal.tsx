'use client'

import React, { useState } from 'react'
import { HYROX_EXERCISES, TIME_BOXES } from '@/lib/hyroxExerciseData'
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
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface HyroxGenericModalProps {
  isOpen: boolean
  onClose: () => void
}

export const HyroxGenericModal: React.FC<HyroxGenericModalProps> = ({ isOpen, onClose }) => {
  const [selectedTimeBox, setSelectedTimeBox] = useState<TimeBox>(TIME_BOXES[0])
  const [selectedRestPeriod, setSelectedRestPeriod] = useState<number>(60)
  const [exerciseCount, setExerciseCount] = useState<number>(3)
  const [includeRunning, setIncludeRunning] = useState<boolean>(false)
  const [selectedExercises, setSelectedExercises] = useState<number[]>(
    HYROX_EXERCISES.slice(0, 4).map((ex) => ex.id)
  )
  const [workout, setWorkout] = useState<HyroxWorkout | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  const handleExerciseToggle = (exerciseId: number, checked: boolean) => {
    if (checked) {
      setSelectedExercises((prev) => [...prev, exerciseId])
    } else {
      setSelectedExercises((prev) => prev.filter((id) => id !== exerciseId))
    }
  }

  const availableExercises = HYROX_EXERCISES.filter((ex) => selectedExercises.includes(ex.id))

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (availableExercises.length === 0) {
      alert('Please select at least one exercise')
      return
    }

    if (exerciseCount > availableExercises.length) {
      alert(
        `Cannot select ${exerciseCount} exercises from ${availableExercises.length} available exercises`
      )
      return
    }

    setIsLoading(true)

    const config = {
      selectedTimeBox,
      exerciseCount,
      availableExercises,
      selectedRestPeriod,
      includeRunning,
    }

    try {
      const response = await fetch('/api/hyroxgeneric', {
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
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setWorkout(null)
    setSelectedTimeBox(TIME_BOXES[0])
    setSelectedRestPeriod(60)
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

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] w-[95vw] max-w-3xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-paynes dark:text-gray-200">
            HYROX Generic Workout Generator
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
                <SelectTrigger className="h-12 w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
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
                Number of Exercises
              </label>
              <Select
                value={exerciseCount.toString()}
                onValueChange={(val) => setExerciseCount(Number(val))}
              >
                <SelectTrigger className="h-12 w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
                  <SelectValue placeholder="Select Exercise Count" />
                </SelectTrigger>
                <SelectContent className="rounded-lg border border-verdigris bg-powder">
                  {[2, 3, 4, 5, 6].map((count) => (
                    <SelectItem key={count} value={count.toString()} className="text-paynes">
                      {count} exercises
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium text-paynes dark:text-gray-200">
                Rest Period (seconds)
              </label>
              <Select
                value={selectedRestPeriod.toString()}
                onValueChange={(val) => setSelectedRestPeriod(Number(val))}
              >
                <SelectTrigger className="h-12 w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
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

            <div className="flex items-center justify-between py-2">
              <label className="text-sm font-medium text-paynes dark:text-gray-200">
                Include Running
              </label>
              <Switch
                checked={includeRunning}
                onCheckedChange={setIncludeRunning}
                className="h-8 w-20 rounded border bg-paynes p-2 text-sm text-white dark:border-gray-600 dark:bg-gray-700 dark:text-white"
              />
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="text-sm font-medium text-paynes dark:text-gray-200">
                Available Equipment
              </label>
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

            <div className="grid grid-cols-1 gap-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800 sm:grid-cols-2">
              {HYROX_EXERCISES.map((exercise) => (
                <div key={exercise.id} className="flex items-center space-x-3 py-1">
                  <Checkbox
                    id={`exercise-${exercise.id}`}
                    checked={selectedExercises.includes(exercise.id)}
                    onCheckedChange={(checked) =>
                      handleExerciseToggle(exercise.id, checked === true)
                    }
                    className="h-5 w-5"
                  />
                  <label
                    htmlFor={`exercise-${exercise.id}`}
                    className="flex min-h-[44px] flex-1 cursor-pointer items-center text-sm font-medium text-paynes dark:text-gray-200"
                  >
                    {exercise.name}
                  </label>
                </div>
              ))}
            </div>

            <p className="text-xs text-gray-600 dark:text-gray-400">
              Selected: {selectedExercises.length} exercises
            </p>
            <p className="text-xs text-gray-600 dark:text-gray-400">
              Will use: {Math.min(exerciseCount, selectedExercises.length)} exercises
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="submit"
              disabled={isLoading || selectedExercises.length === 0}
              className="h-12 flex-1 rounded-lg bg-paynes px-4 py-2 text-powder hover:bg-paynes/90 focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2"
            >
              {isLoading ? 'Generating...' : 'Generate Generic Workout'}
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
      </DialogContent>
    </Dialog>
  )
}
