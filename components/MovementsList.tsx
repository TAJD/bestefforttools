'use client'

import React, { useId, useState } from 'react'
import { Ban, Heart, Lock, LockOpen, MoreHorizontal, RefreshCw } from 'lucide-react'
import { chipClass } from '@/components/ui/choice-chips'

import { getExerciseFrequency, type HistoryEntry } from '@/lib/workoutHistory'
import { type UserPrefs } from '@/lib/userPrefs'
import { movementAmount } from '@/lib/workoutScheme'
import type { GeneratedWorkout, WorkoutMovement, WorkoutType } from '@/types/workouts'

interface MovementsListProps {
  workout: GeneratedWorkout
  type: WorkoutType
  history: HistoryEntry[]
  lockedIndices: Set<number>
  userPrefs: UserPrefs | null
  onToggleFavoriteExercise: (name: string) => void
  onToggleBannedExercise: (name: string) => void
  onTogglePin: (index: number) => void
  onReplaceMovement: (index: number) => void
  renderIcon: (iconName: string) => React.ReactNode
}

interface MovementRowProps {
  movement: WorkoutMovement
  index: number
  type: WorkoutType
  amount: string | null
  recentCount: number
  isLocked: boolean
  supportsPin: boolean
  isFav: boolean
  isBanned: boolean
  onToggleFavoriteExercise: (name: string) => void
  onToggleBannedExercise: (name: string) => void
  onTogglePin: (index: number) => void
  onReplaceMovement: (index: number) => void
  renderIcon: (iconName: string) => React.ReactNode
}

const PIN_SUPPORTED_TYPES: readonly string[] = ['couplet', 'triplet', '21-15-9']

const ICON_BUTTON =
  'inline-flex h-11 w-11 shrink-0 items-center justify-center border-2 border-transparent text-fg-muted hover:border-ink hover:text-fg focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ink dark:hover:border-bone dark:focus-visible:outline-lime'

const STATUS_BADGE =
  'inline-flex items-center gap-1 border border-ink px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-fg dark:border-bone'

const MovementRow: React.FC<MovementRowProps> = ({
  movement,
  index,
  type,
  amount,
  recentCount,
  isLocked,
  supportsPin,
  isFav,
  isBanned,
  onToggleFavoriteExercise,
  onToggleBannedExercise,
  onTogglePin,
  onReplaceMovement,
  renderIcon,
}) => {
  const [showActions, setShowActions] = useState(false)
  const actionsId = useId()
  const exName = movement.exercise.name
  return (
    <li
      style={
        {
          animation: `fade-in-up 0.3s ease-out ${index * 0.06}s both`,
          '--fade-y': '8px',
        } as React.CSSProperties
      }
      className={`py-1 dark:text-bone ${isLocked ? 'border-l-4 border-ink pl-2 dark:border-lime' : ''}`}
    >
      <div className="flex items-center gap-2">
        <span className="shrink-0">{renderIcon(movement.exercise.icon)}</span>
        <div className="min-w-0 flex-1">
          <p className="text-base text-fg">
            {amount && (
              <>
                <span className="font-mono font-bold">{amount}</span>{' '}
              </>
            )}
            {exName}
          </p>
          {(isLocked || isFav || isBanned || recentCount >= 3) && (
            <p className="mt-1 flex flex-wrap gap-1">
              {isLocked && <span className={STATUS_BADGE}>Pinned</span>}
              {isFav && <span className={STATUS_BADGE}>Favourite</span>}
              {isBanned && <span className={STATUS_BADGE}>Won&apos;t suggest</span>}
              {recentCount >= 3 && (
                <span
                  title={`Appeared in ${recentCount} of your last 4 sessions`}
                  className={STATUS_BADGE}
                >
                  Repeat {recentCount}/4
                </span>
              )}
            </p>
          )}
        </div>
        {type !== 'emom' && (
          <button
            type="button"
            onClick={() => onReplaceMovement(index)}
            aria-label={`Replace ${exName}`}
            title="Swap this exercise — keeps the rest of the workout"
            className={ICON_BUTTON}
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowActions((v) => !v)}
          aria-expanded={showActions}
          aria-controls={actionsId}
          aria-label={`More actions for ${exName}`}
          className={ICON_BUTTON}
        >
          <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
      {showActions && (
        <div id={actionsId} className="mt-2 flex flex-wrap gap-2 pl-8">
          <button
            type="button"
            aria-pressed={isFav}
            onClick={() => onToggleFavoriteExercise(exName)}
            aria-label={`Favourite: ${exName}`}
            title="Favourites are suggested more often"
            className={chipClass(isFav, 'sm')}
          >
            <Heart className={`mr-1 h-3 w-3 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
            Favourite
          </button>
          <button
            type="button"
            aria-pressed={isBanned}
            onClick={() => onToggleBannedExercise(exName)}
            aria-label={`Don't suggest: ${exName}`}
            title="Never suggest this exercise again"
            className={chipClass(isBanned, 'sm')}
          >
            <Ban className="mr-1 h-3 w-3" aria-hidden="true" />
            Don&apos;t suggest
          </button>
          {supportsPin && (
            <button
              type="button"
              aria-pressed={isLocked}
              onClick={() => onTogglePin(index)}
              aria-label={`Keep on re-roll: ${exName}`}
              title="Keep this exercise when you generate again"
              className={chipClass(isLocked, 'sm')}
            >
              {isLocked ? (
                <Lock className="mr-1 h-3 w-3" aria-hidden="true" />
              ) : (
                <LockOpen className="mr-1 h-3 w-3" aria-hidden="true" />
              )}
              Keep on re-roll
            </button>
          )}
        </div>
      )}
    </li>
  )
}

export const MovementsList: React.FC<MovementsListProps> = ({
  workout,
  type,
  history,
  lockedIndices,
  userPrefs,
  onToggleFavoriteExercise,
  onToggleBannedExercise,
  onTogglePin,
  onReplaceMovement,
  renderIcon,
}) => {
  const supportsPin = PIN_SUPPORTED_TYPES.includes(type)
  return (
    <ul className="divide-y divide-ink/20 dark:divide-bone/20">
      {workout.movements.map((movement, index) => (
        <MovementRow
          key={index}
          movement={movement}
          index={index}
          type={type}
          amount={movementAmount(workout, type, movement)}
          // History index 0 is the just-saved current workout — skip it so we
          // don't flag every movement as "Repeat".
          recentCount={getExerciseFrequency(movement.exercise.name, history.slice(1), 4)}
          isLocked={lockedIndices.has(index)}
          supportsPin={supportsPin}
          isFav={userPrefs?.favorites.includes(movement.exercise.name) ?? false}
          isBanned={userPrefs?.banned.includes(movement.exercise.name) ?? false}
          onToggleFavoriteExercise={onToggleFavoriteExercise}
          onToggleBannedExercise={onToggleBannedExercise}
          onTogglePin={onTogglePin}
          onReplaceMovement={onReplaceMovement}
          renderIcon={renderIcon}
        />
      ))}
    </ul>
  )
}
