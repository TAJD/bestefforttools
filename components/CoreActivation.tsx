'use client'

import React, { useState, useMemo, useSyncExternalStore } from 'react'
import { Skeleton } from '@/components/ui/skeleton'
import { ChoiceChips } from '@/components/ui/choice-chips'
import { ToolPanel } from '@/components/ui/tool-panel'
import { MarkDone } from '@/components/MarkDone'
import { resultKey } from '@/lib/workoutHistory'
import { Button } from '@/components/ui/button'
import { ExternalLink, RefreshCw } from 'lucide-react'
import { ExerciseType } from '@/types/coreActivation'
import {
  generateDailyCoreActivation,
  generateRandomCoreActivation,
  localDateKey,
} from '@/lib/coreActivationGenerator'
import { subscribeToDayChange } from '@/lib/dailyDateKey'

const TYPE_OPTIONS = [
  { value: 'exercise', label: 'Exercises' },
  { value: 'yoga', label: 'Yoga' },
] as const

function getServerDateKey(): string | null {
  return null
}

const CoreActivation: React.FC = () => {
  const [exerciseType, setExerciseType] = useState<ExerciseType>('exercise')
  const [regenerationKey, setRegenerationKey] = useState(0)
  const [isRegenerating, setIsRegenerating] = useState(false)

  // Generate exercises based on type and regeneration key
  const dateKey = useSyncExternalStore(subscribeToDayChange, localDateKey, getServerDateKey)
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

  return (
    <ToolPanel title="Today's set">
      <ChoiceChips
        legend="Type"
        options={TYPE_OPTIONS}
        value={exerciseType}
        onChange={setExerciseType}
      />

      <p className="mt-4 border-l-4 border-ink bg-bone p-3 text-sm text-fg dark:border-lime dark:bg-ink">
        <strong>How to run it:</strong>{' '}
        {exerciseType === 'yoga'
          ? 'Move through the three poses twice, breathing slowly. About five minutes.'
          : 'Two rounds of all three, resting 20 s between exercises. About five minutes.'}
      </p>

      <ol className="my-5 grid gap-3 sm:grid-cols-3" aria-busy={!exercises}>
        {!exercises &&
          [0, 1, 2].map((index) => (
            <li
              key={index}
              data-testid="core-activation-placeholder"
              className="border-2 border-ink bg-bone p-4 dark:border-bone dark:bg-ink"
            >
              <Skeleton className="mb-3 h-6 w-3/4 rounded-none" />
              <Skeleton className="h-5 w-1/2 rounded-none" />
            </li>
          ))}
        {exercises?.map((exercise, index) => (
          <li
            key={index}
            className="flex flex-col border-2 border-ink bg-bone p-4 dark:border-bone dark:bg-ink"
          >
            <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
              {index + 1} · {exercise.modality}
            </span>
            <h3 className="mb-0 mt-1 text-lg font-semibold text-fg">{exercise.name}</h3>
            <p className="mt-1 font-mono text-xs font-bold text-fg">
              {exercise.type === 'yoga'
                ? 'Hold for 5 slow breaths'
                : '8–10 slow reps or a 30 s hold'}
            </p>
            {exercise.scaling && <p className="mt-2 text-sm text-fg">{exercise.scaling}</p>}
            {exercise.type === 'yoga' && exercise.yogaLink && (
              <a
                href={exercise.yogaLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-3 inline-flex min-h-[44px] items-center gap-1 text-sm font-medium"
              >
                How to do it
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            )}
          </li>
        ))}
      </ol>

      {exercises && (
        <div className="mb-3">
          <MarkDone
            activity={{
              tool: 'core-activation',
              title: exerciseType === 'yoga' ? 'Core yoga set' : 'Core exercise set',
              summary: exercises.map((e) => e.name).join(', '),
              href: '/core-activation',
              key: resultKey('core-activation', exercises.map((e) => e.name).join('|')),
            }}
            minutes={5}
            className="w-full"
          />
        </div>
      )}

      <Button
        type="button"
        onClick={handleRegenerate}
        disabled={isRegenerating}
        className="min-h-[44px] w-full"
      >
        <RefreshCw className={isRegenerating ? 'animate-spin' : ''} aria-hidden="true" />
        {isRegenerating ? 'Generating…' : 'New selection'}
      </Button>
      <p className="mt-3 text-xs text-fg-muted">
        A new set appears each day. Use the button for a different one now.
      </p>
    </ToolPanel>
  )
}

export default CoreActivation
