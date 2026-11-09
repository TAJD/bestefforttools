'use client'

import React from 'react'
import { Play } from 'lucide-react'

import { type UserPrefs } from '@/lib/userPrefs'
import type { UseWorkoutShareResult } from '@/lib/useWorkoutShare'
import { formatBookendItem, getCooldown, getWarmup } from '@/lib/warmupCooldown'
import type { HistoryEntry } from '@/lib/workoutHistory'
import type { GeneratedWorkout, WorkoutFocus, WorkoutType } from '@/types/workouts'

import { EmomDisplay } from '@/components/EmomDisplay'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { MovementsList } from '@/components/MovementsList'
import { RpeLogger } from '@/components/RpeLogger'
import { WorkoutShareMenu } from '@/components/WorkoutShareMenu'

interface WorkoutDisplayProps {
  workout: GeneratedWorkout
  type: WorkoutType
  focus: WorkoutFocus
  targetTime: number
  bookendOn: boolean
  history: HistoryEntry[]
  lockedIndices: Set<number>
  userPrefs: UserPrefs | null
  currentEntryId: string | null
  rpeValues: (number | undefined)[]
  rpeStatus: string | null
  seed: string | null
  shareUrl?: string
  share: UseWorkoutShareResult
  containerRef: React.Ref<HTMLDivElement>
  onToggleFavoriteExercise: (name: string) => void
  onToggleBannedExercise: (name: string) => void
  onTogglePin: (index: number) => void
  onReplaceMovement: (index: number) => void
  onChangeRpe: (next: (number | undefined)[]) => void
  onSaveRpe: () => void
  onStartRunner: () => void
  renderIcon: (iconName: string) => React.ReactNode
}

function renderHeader(workout: GeneratedWorkout, type: WorkoutType, targetTime: number) {
  if (type === 'totalreps') return `Complete ${targetTime} total reps/calories:`
  if (type === '21-15-9') return '21-15-9 For Time:'
  if (type === 'emom' && workout.emom) {
    const intervalMinutes = workout.emom.intervalSeconds / 60
    const plural = workout.emom.intervalSeconds > 60 ? 's' : ''
    const rounds = `${workout.rounds} round${workout.rounds === 1 ? '' : 's'}`
    return `${workout.emom.totalMinutes}-min EMOM (${rounds}), every ${intervalMinutes} min${plural}:`
  }
  return `${workout.rounds} Rounds For Time:`
}

// Bookend short-circuits when data is null so the parent stays flat (no
// `&& <Bookend />` guard at the call site).
const Bookend: React.FC<{
  label: string
  data: ReturnType<typeof getWarmup> | null
}> = ({ label, data }) => {
  if (!data) return null
  return (
    <div className="border-2 border-ink p-3 dark:border-bone">
      <div className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
        {label} · ~{Math.round(data.estimatedSeconds / 60)} min
      </div>
      <ul className="space-y-1 text-sm dark:text-bone">
        {data.items.map((item, i) => (
          <li key={i}>• {formatBookendItem(item)}</li>
        ))}
      </ul>
    </div>
  )
}

export const WorkoutDisplay: React.FC<WorkoutDisplayProps> = ({
  workout,
  type,
  focus,
  targetTime,
  bookendOn,
  history,
  lockedIndices,
  userPrefs,
  currentEntryId,
  rpeValues,
  rpeStatus,
  seed,
  shareUrl,
  share,
  containerRef,
  onToggleFavoriteExercise,
  onToggleBannedExercise,
  onTogglePin,
  onReplaceMovement,
  onChangeRpe,
  onSaveRpe,
  onStartRunner,
  renderIcon,
}) => {
  return (
    <div
      ref={containerRef}
      tabIndex={-1}
      role="region"
      aria-label="Your workout"
      style={
        { animation: 'fade-in-up 0.25s ease-out both', '--fade-y': '10px' } as React.CSSProperties
      }
      className="mt-4 scroll-mt-24 space-y-4 rounded-none bg-bone-2 p-4 focus:outline-none dark:bg-ink-2"
    >
      <Bookend label="Warm-up" data={bookendOn ? getWarmup(focus) : null} />

      <div className="text-lg font-bold dark:text-bone">
        {renderHeader(workout, type, targetTime)}
      </div>

      {type === 'emom' && workout.emom ? (
        <EmomDisplay emom={workout.emom} movements={workout.movements} renderIcon={renderIcon} />
      ) : type === '21-15-9' ? (
        <div className="space-y-4">
          {[21, 15, 9].map((repCount, roundIndex) => (
            <div key={roundIndex} className="space-y-2">
              <div className="text-md font-semibold dark:text-bone">
                Round {roundIndex + 1}: {repCount} reps each
              </div>
              <ul className="ml-4 space-y-1">
                {workout.movements.map((movement, index) => (
                  <li key={index} className="flex items-center gap-3 dark:text-bone">
                    {renderIcon(movement.exercise.icon)}
                    <span>{movement.exercise.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      ) : (
        <MovementsList
          workout={workout}
          type={type}
          history={history}
          lockedIndices={lockedIndices}
          userPrefs={userPrefs}
          onToggleFavoriteExercise={onToggleFavoriteExercise}
          onToggleBannedExercise={onToggleBannedExercise}
          onTogglePin={onTogglePin}
          onReplaceMovement={onReplaceMovement}
          renderIcon={renderIcon}
        />
      )}

      <Bookend label="Cooldown" data={bookendOn ? getCooldown() : null} />

      <RpeLogger
        movements={workout.movements}
        rpeValues={rpeValues}
        rpeStatus={rpeStatus}
        onChangeRpe={onChangeRpe}
        onSaveRpe={onSaveRpe}
        currentEntryId={currentEntryId}
        type={type}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
        <div className="flex flex-wrap items-center gap-3 text-sm text-fg-muted dark:text-fg-muted">
          <span>Estimated time: {Math.round(workout.estimatedTime / 60)} minutes</span>
          {seed && (
            <button
              type="button"
              onClick={share.copyLink}
              title="Copy a link that reproduces this exact workout"
              className="inline-flex items-center gap-1 border-2 border-ink bg-bone px-2 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone dark:border-bone dark:bg-ink dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
            >
              Seed {seed}
            </button>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onStartRunner}
            aria-label="Start active workout"
            className="inline-flex min-h-[44px] items-center gap-1 rounded-none bg-lime px-3 py-2 text-sm font-semibold text-ink hover:bg-lime-2 focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2"
          >
            <Play className="h-4 w-4" aria-hidden="true" />
            Start
          </button>
          <WorkoutShareMenu controller={share} />
        </div>
      </div>

      <FeedbackWidget key={seed} sourceUrl={shareUrl} />
    </div>
  )
}
