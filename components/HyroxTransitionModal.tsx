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
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'

interface HyroxTransitionModalProps {
  isOpen: boolean
  onClose: () => void
}

export const HyroxTransitionModal: React.FC<HyroxTransitionModalProps> = ({ isOpen, onClose }) => {
  const [selectedExercise, setSelectedExercise] = useState<HyroxExercise>(HYROX_EXERCISES[0])
  const [selectedTimeBox, setSelectedTimeBox] = useState<TimeBox>(TIME_BOXES[0])
  const [selectedRestPeriod, setSelectedRestPeriod] = useState<number>(60)
  const [percentageRaceDistance, setPercentageRaceDistance] = useState<number>(50)
  const [includeRunning, setIncludeRunning] = useState<boolean>(false)
  const [workout, setWorkout] = useState<HyroxWorkout | null>(null)
  const [isLoading, setIsLoading] = useState<boolean>(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)

    const config = {
      selectedTimeBox,
      selectedExercise,
      percentageRaceDistance: percentageRaceDistance / 100,
      selectedRestPeriod,
      includeRunning,
      strictTransitions: true, // Always true for transition workouts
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
    } finally {
      setIsLoading(false)
    }
  }

  const handleReset = () => {
    setWorkout(null)
    setSelectedExercise(HYROX_EXERCISES[0])
    setSelectedTimeBox(TIME_BOXES[0])
    setSelectedRestPeriod(60)
    setPercentageRaceDistance(50)
    setIncludeRunning(false)
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] w-[95vw] max-w-2xl overflow-y-auto p-4 sm:p-6">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-paynes dark:text-gray-200">
            HYROX Transition Workout Generator
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 sm:space-y-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-paynes dark:text-gray-200">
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
                <SelectTrigger className="h-12 w-full rounded-lg text-paynes dark:border-gray-600 dark:bg-gray-700">
                  <SelectValue placeholder="Select HYROX Exercise" />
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
                Select Rest Period (seconds)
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

          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="submit"
              disabled={isLoading}
              className="h-12 flex-1 rounded-lg bg-paynes px-4 py-2 text-powder hover:bg-paynes/90 focus:outline-none focus:ring-2 focus:ring-paynes focus:ring-offset-2"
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
