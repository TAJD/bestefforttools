'use client'

import React, { useState, useMemo, useSyncExternalStore } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { ExternalLink, RefreshCw } from 'lucide-react'
import { ExerciseType } from '@/types/coreActivation'
import {
  generateDailyCoreActivation,
  generateRandomCoreActivation,
  localDateKey,
} from '@/lib/coreActivationGenerator'

function subscribeToNothing(): () => void {
  return () => {}
}

function getServerDateKey(): string | null {
  return null
}

const CoreActivation: React.FC = () => {
  const [exerciseType, setExerciseType] = useState<ExerciseType>('exercise')
  const [regenerationKey, setRegenerationKey] = useState(0)
  const [isRegenerating, setIsRegenerating] = useState(false)

  // Generate exercises based on type and regeneration key
  const dateKey = useSyncExternalStore(subscribeToNothing, localDateKey, getServerDateKey)
  const exercises = useMemo(() => {
    if (regenerationKey === 0) {
      return dateKey ? generateDailyCoreActivation(exerciseType, dateKey) : null
    }
    return generateRandomCoreActivation(exerciseType)
  }, [exerciseType, regenerationKey, dateKey])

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
    <div className="rounded-none bg-bone p-6 shadow-brutal dark:bg-ink-2">
      {/* Header with toggle */}
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-fg">Daily Core Activation</h2>
          <p className="mt-1 text-sm text-fg-muted">3 exercises from different modalities</p>
        </div>

        <div className="flex items-center gap-3">
          <Label
            htmlFor="exercise-type"
            className={`text-sm font-medium ${
              exerciseType === 'exercise' ? 'text-fg' : 'text-fg-muted'
            }`}
          >
            Exercises
          </Label>
          <Switch
            id="exercise-type"
            checked={exerciseType === 'yoga'}
            onCheckedChange={handleTypeToggle}
            className="data-[state=checked]:bg-lime"
          />
          <Label
            htmlFor="exercise-type"
            className={`text-sm font-medium ${
              exerciseType === 'yoga' ? 'text-fg' : 'text-fg-muted'
            }`}
          >
            Yoga
          </Label>
        </div>
      </div>

      {/* Exercise cards */}
      <div className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy={!exercises}>
        {!exercises &&
          [0, 1, 2].map((index) => (
            <div
              key={index}
              data-testid="core-activation-placeholder"
              className="rounded-none border border-ink bg-bone p-4 dark:border-bone dark:bg-ink-2"
            >
              <Skeleton className="mb-3 h-6 w-3/4 rounded-none" />
              <Skeleton className="mb-3 h-5 w-1/2 rounded-none" />
              <Skeleton className="h-5 w-1/3 rounded-none" />
            </div>
          ))}
        {exercises?.map((exercise, index) => (
          <div
            key={index}
            className="rounded-none border border-ink bg-bone p-4 transition-all hover:shadow-brutal dark:border-bone dark:bg-ink-2"
          >
            {/* Exercise name */}
            <h3 className="mb-2 text-lg font-semibold text-fg">{exercise.name}</h3>

            {/* Modality category */}
            <div className="mb-2">
              <span className="inline-block rounded-none bg-surface-2 px-3 py-1 text-xs font-medium text-fg dark:bg-ink-3 dark:text-fg-muted">
                {exercise.modality}
              </span>
            </div>

            {/* Type badge */}
            <div className="mb-3">
              <span
                className={`inline-block rounded-none px-3 py-1 text-xs font-medium ${
                  exercise.type === 'yoga'
                    ? 'bg-lime text-fg dark:bg-lime/20 dark:text-lime'
                    : 'bg-surface-2 text-fg dark:bg-ink-3 dark:text-fg-muted'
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
                className="inline-flex items-center gap-1 text-sm font-medium text-brand transition-colors hover:text-brand/80 dark:text-lime dark:hover:text-lime/80"
              >
                View Reference
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </div>
        ))}
      </div>

      {/* Regenerate button */}
      <button
        onClick={handleRegenerate}
        disabled={isRegenerating}
        className="flex w-full items-center justify-center gap-2 rounded-none bg-lime px-6 py-3 font-display tracking-widest text-ink transition-colors hover:bg-lime/80 disabled:opacity-50 dark:bg-lime dark:hover:bg-lime/80"
      >
        <RefreshCw
          className={`h-4 w-4 ${isRegenerating ? 'animate-spin' : ''}`}
          aria-hidden="true"
        />
        {isRegenerating ? 'Generating...' : 'Generate New Selection'}
      </button>

      {/* Info text */}
      <p className="mt-4 text-center text-xs text-fg-muted">
        Daily selection refreshes automatically each day. Use the button above to get a different
        selection.
      </p>
    </div>
  )
}

export default CoreActivation
