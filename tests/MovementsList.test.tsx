import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

import { MovementsList } from '@/components/MovementsList'
import type { Exercise, GeneratedWorkout, WorkoutMovement } from '@/types/workouts'

const makeExercise = (name: string): Exercise => ({
  name,
  type: ['total'],
  modality: 'reps',
  timePerStandardMeasure: 1,
  icon: 'dumbbell',
})

const makeMovement = (name: string): WorkoutMovement => ({
  exercise: makeExercise(name),
  units: 10,
})

const workout: GeneratedWorkout = {
  movements: [makeMovement('Thrusters'), makeMovement('Pull-ups')],
  rounds: 3,
  estimatedTime: 600,
}

const noop = () => {}

const renderList = (lockedIndices: Set<number>) =>
  render(
    <MovementsList
      workout={workout}
      type="couplet"
      history={[]}
      lockedIndices={lockedIndices}
      userPrefs={null}
      reducedMotion={true}
      onToggleFavoriteExercise={noop}
      onToggleBannedExercise={noop}
      onTogglePin={noop}
      onReplaceMovement={noop}
      renderIcon={() => null}
    />
  )

describe('MovementsList locked-row highlight', () => {
  it('applies the border highlight classes to a locked row as discrete classes', () => {
    renderList(new Set([0]))

    // The locked row contains "Thrusters"; walk up to the <li> row.
    const lockedRow = screen.getByText(/Thrusters/).closest('li')
    expect(lockedRow).not.toBeNull()
    // Regression guard: the classes must be space-separated, not fused into
    // "text-boneborder-l-4" (the original missing-space bug), so each is a
    // real, applied class.
    expect(lockedRow).toHaveClass('border-l-4')
    expect(lockedRow).toHaveClass('border-lime')
    expect(lockedRow).toHaveClass('dark:text-bone')
  })

  it('does not apply the highlight to an unlocked row', () => {
    renderList(new Set([0]))

    const unlockedRow = screen.getByText(/Pull-ups/).closest('li')
    expect(unlockedRow).not.toBeNull()
    expect(unlockedRow).not.toHaveClass('border-l-4')
  })
})
