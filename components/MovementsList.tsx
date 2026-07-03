'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Ban, Heart, Lock, LockOpen, RefreshCw } from 'lucide-react'

import { getExerciseFrequency, type HistoryEntry } from '@/lib/workoutHistory'
import { type UserPrefs } from '@/lib/userPrefs'
import type { GeneratedWorkout, WorkoutMovement, WorkoutType } from '@/types/workouts'

interface MovementsListProps {
  workout: GeneratedWorkout
  type: WorkoutType
  history: HistoryEntry[]
  lockedIndices: Set<number>
  userPrefs: UserPrefs | null
  reducedMotion: boolean | null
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
  recentCount: number
  isLocked: boolean
  supportsPin: boolean
  isFav: boolean
  isBanned: boolean
  reducedMotion: boolean | null
  onToggleFavoriteExercise: (name: string) => void
  onToggleBannedExercise: (name: string) => void
  onTogglePin: (index: number) => void
  onReplaceMovement: (index: number) => void
  renderIcon: (iconName: string) => React.ReactNode
}

interface ToggleIconButtonProps {
  active: boolean
  onClick: () => void
  ariaLabel: string
  title: string
  activeClassName: string
  inactiveClassName: string
  children: React.ReactNode
}

const PIN_SUPPORTED_TYPES: readonly string[] = ['couplet', 'triplet', '21-15-9']

const TOGGLE_BUTTON_BASE = 'inline-flex items-center justify-center rounded-none border-2 p-1'

// Shared shell for the favorite / banned / pin row buttons. Centralizes the
// active vs inactive class swap so MovementRow doesn't accumulate ternaries.
const ToggleIconButton: React.FC<ToggleIconButtonProps> = ({
  active,
  onClick,
  ariaLabel,
  title,
  activeClassName,
  inactiveClassName,
  children,
}) => (
  <button
    type="button"
    onClick={onClick}
    aria-label={ariaLabel}
    aria-pressed={active}
    title={title}
    className={`${TOGGLE_BUTTON_BASE} ${active ? activeClassName : inactiveClassName}`}
  >
    {children}
  </button>
)

const FAVORITE_ACTIVE_CLASS = 'border-ink bg-bone text-danger-text dark:border-bone dark:bg-ink'
const FAVORITE_INACTIVE_CLASS =
  'border-transparent text-fg-muted hover:border-ink hover:text-danger-text dark:hover:border-bone'
const BAN_ACTIVE_CLASS = FAVORITE_ACTIVE_CLASS
const BAN_INACTIVE_CLASS = FAVORITE_INACTIVE_CLASS
const PIN_ACTIVE_CLASS = 'border-ink bg-lime text-ink dark:border-bone'
const PIN_INACTIVE_CLASS =
  'border-transparent text-fg-muted hover:border-ink hover:text-ink dark:hover:border-bone dark:hover:text-bone'

const MovementRow: React.FC<MovementRowProps> = ({
  movement,
  index,
  type,
  recentCount,
  isLocked,
  supportsPin,
  isFav,
  isBanned,
  reducedMotion,
  onToggleFavoriteExercise,
  onToggleBannedExercise,
  onTogglePin,
  onReplaceMovement,
  renderIcon,
}) => {
  const exName = movement.exercise.name
  const unit = movement.exercise.modality === 'calories' ? 'calories' : 'reps'
  return (
    <motion.li
      variants={{
        hidden: { opacity: 0, y: reducedMotion ? 0 : 8 },
        show: { opacity: 1, y: 0 },
      }}
      className={`flex items-center gap-3 dark:text-bone ${
        isLocked ? 'border-l-4 border-lime pl-2' : ''
      }`}
    >
      {renderIcon(movement.exercise.icon)}
      <span className="flex-1">
        {movement.units} {unit} {exName}
      </span>
      <ToggleIconButton
        active={isFav}
        onClick={() => onToggleFavoriteExercise(exName)}
        ariaLabel={isFav ? `Unfavorite ${exName}` : `Favorite ${exName}`}
        title={
          isFav
            ? 'Favorited — biases generation toward this exercise'
            : 'Favorite — biases generation toward this exercise'
        }
        activeClassName={FAVORITE_ACTIVE_CLASS}
        inactiveClassName={FAVORITE_INACTIVE_CLASS}
      >
        <Heart className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} aria-hidden="true" />
      </ToggleIconButton>
      <ToggleIconButton
        active={isBanned}
        onClick={() => onToggleBannedExercise(exName)}
        ariaLabel={isBanned ? `Unban ${exName}` : `Ban ${exName}`}
        title={
          isBanned
            ? 'Banned — excluded from future generations'
            : 'Ban — exclude this exercise from future generations'
        }
        activeClassName={BAN_ACTIVE_CLASS}
        inactiveClassName={BAN_INACTIVE_CLASS}
      >
        <Ban className="h-4 w-4" aria-hidden="true" />
      </ToggleIconButton>
      {supportsPin && (
        <ToggleIconButton
          active={isLocked}
          onClick={() => onTogglePin(index)}
          ariaLabel={isLocked ? `Unpin ${exName}` : `Pin ${exName}`}
          title={
            isLocked
              ? 'Pinned — this exercise will survive the next re-roll'
              : 'Pin this exercise so it stays through re-rolls'
          }
          activeClassName={PIN_ACTIVE_CLASS}
          inactiveClassName={PIN_INACTIVE_CLASS}
        >
          {isLocked ? (
            <Lock className="h-4 w-4" aria-hidden="true" />
          ) : (
            <LockOpen className="h-4 w-4" aria-hidden="true" />
          )}
        </ToggleIconButton>
      )}
      {type !== 'emom' && (
        <button
          type="button"
          onClick={() => onReplaceMovement(index)}
          aria-label={`Replace ${exName}`}
          title="Swap this exercise — keeps the rest of the workout"
          className="inline-flex items-center justify-center rounded-none border-2 border-transparent p-1 text-fg-muted hover:border-ink hover:text-ink dark:hover:border-bone dark:hover:text-bone"
        >
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
      {recentCount >= 3 && (
        <span
          title={`Appeared in ${recentCount} of your last 4 sessions`}
          className="ml-1 inline-flex items-center border-2 border-ink bg-bone px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-ink dark:border-bone dark:bg-ink dark:text-bone"
        >
          Repeat {recentCount}/4
        </span>
      )}
    </motion.li>
  )
}

export const MovementsList: React.FC<MovementsListProps> = ({
  workout,
  type,
  history,
  lockedIndices,
  userPrefs,
  reducedMotion,
  onToggleFavoriteExercise,
  onToggleBannedExercise,
  onTogglePin,
  onReplaceMovement,
  renderIcon,
}) => {
  const supportsPin = PIN_SUPPORTED_TYPES.includes(type)
  return (
    <motion.ul
      initial="hidden"
      animate="show"
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: reducedMotion ? 0 : 0.06 } },
      }}
      className="space-y-2"
    >
      {workout.movements.map((movement, index) => (
        <MovementRow
          key={index}
          movement={movement}
          index={index}
          type={type}
          // History index 0 is the just-saved current workout — skip it so we
          // don't flag every movement as "Repeat".
          recentCount={getExerciseFrequency(movement.exercise.name, history.slice(1), 4)}
          isLocked={lockedIndices.has(index)}
          supportsPin={supportsPin}
          isFav={userPrefs?.favorites.includes(movement.exercise.name) ?? false}
          isBanned={userPrefs?.banned.includes(movement.exercise.name) ?? false}
          reducedMotion={reducedMotion}
          onToggleFavoriteExercise={onToggleFavoriteExercise}
          onToggleBannedExercise={onToggleBannedExercise}
          onTogglePin={onTogglePin}
          onReplaceMovement={onReplaceMovement}
          renderIcon={renderIcon}
        />
      ))}
    </motion.ul>
  )
}
