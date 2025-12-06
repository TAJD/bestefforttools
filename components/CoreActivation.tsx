'use client'

import React, { useState, useMemo } from 'react'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ExternalLink, RefreshCw } from 'lucide-react'
import { CoreExercise, ExerciseType } from '@/types/coreActivation'
import {
  generateDailyCoreActivation,
  generateRandomCoreActivation,
} from '@/lib/coreActivationGenerator'

const CoreActivation: React.FC = () => {
  const [exerciseType, setExerciseType] = useState<ExerciseType>('exercise')
  const [regenerationKey, setRegenerationKey] = useState(0)
  const [isRegenerating, setIsRegenerating] = useState(false)

  // Generate exercises based on type and regeneration key
  const exercises = useMemo(() => {
    if (regenerationKey === 0) {
      return generateDailyCoreActivation(exerciseType)
    }
    return generateRandomCoreActivation(exerciseType)
  }, [exerciseType, regenerationKey])

  // Handle manual regeneration
  const handleRegenerate = () => {
    setIsRegenerating(true)
    setRegenerationKey((prev) => prev + 1)

    // Brief animation delay
    setTimeout(() => {
      setIsRegenerating(false)
    }, 300)
  }

  const handleTypeToggle = (checked: boolean) => {
    setExerciseType(checked ? 'yoga' : 'exercise')
  }

  return (
    <div className="rounded-xl bg-white p-6 shadow-lg dark:bg-gray-800">
      {/* Header with toggle */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-paynes dark:text-gray-100">
            Daily Core Activation
          </h2>
          <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
            3 exercises from different modalities
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Label
            htmlFor="exercise-type"
            className={`text-sm font-medium ${
              exerciseType === 'exercise'
                ? 'text-paynes dark:text-gray-100'
                : 'text-gray-400 dark:text-gray-500'
            }`}
          >
            Exercises
          </Label>
          <Switch
            id="exercise-type"
            checked={exerciseType === 'yoga'}
            onCheckedChange={handleTypeToggle}
            className="data-[state=checked]:bg-verdigris"
          />
          <Label
            htmlFor="exercise-type"
            className={`text-sm font-medium ${
              exerciseType === 'yoga'
                ? 'text-paynes dark:text-gray-100'
                : 'text-gray-400 dark:text-gray-500'
            }`}
          >
            Yoga
          </Label>
        </div>
      </div>

      {/* Exercise cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {exercises.map((exercise, index) => (
          <div
            key={index}
            className="rounded-lg border border-verdigris bg-powder p-4 transition-all hover:shadow-md dark:border-gray-600 dark:bg-gray-700"
          >
            {/* Exercise name */}
            <h3 className="mb-2 text-lg font-semibold text-paynes dark:text-gray-100">
              {exercise.name}
            </h3>

            {/* Modality category */}
            <div className="mb-2">
              <span className="inline-block rounded-full bg-celeste px-3 py-1 text-xs font-medium text-paynes dark:bg-gray-600 dark:text-gray-300">
                {exercise.modality}
              </span>
            </div>

            {/* Type badge */}
            <div className="mb-3">
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${
                  exercise.type === 'yoga'
                    ? 'bg-mint text-paynes dark:bg-gray-500 dark:text-gray-200'
                    : 'bg-gray-200 text-gray-700 dark:bg-gray-600 dark:text-gray-300'
                }`}
              >
                {exercise.type === 'yoga' ? 'Yoga Pose' : 'Exercise'}
              </span>
            </div>

            {/* Yoga link */}
            {exercise.type === 'yoga' && exercise.yogaLink && (
              <a
                href={exercise.yogaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-sm font-medium text-verdigris transition-colors hover:text-verdigris/80 dark:text-verdigris dark:hover:text-verdigris/80"
              >
                View Reference
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        ))}
      </div>

      {/* Regenerate button */}
      <button
        onClick={handleRegenerate}
        disabled={isRegenerating}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-verdigris px-6 py-3 font-medium text-powder transition-colors hover:bg-verdigris/90 disabled:opacity-50 dark:bg-verdigris dark:hover:bg-verdigris/90"
      >
        <RefreshCw className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`} />
        {isRegenerating ? 'Generating...' : 'Generate New Selection'}
      </button>

      {/* Info text */}
      <p className="mt-4 text-center text-xs text-gray-500 dark:text-gray-400">
        Daily selection refreshes automatically each day. Use the button above to get a different
        selection.
      </p>
    </div>
  )
}

export default CoreActivation
