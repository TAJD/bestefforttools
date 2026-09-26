import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import ActiveWorkoutRunner from '@/components/ActiveWorkoutRunner'
import type { GeneratedWorkout } from '@/types/workouts'

const workout: GeneratedWorkout = {
  movements: [
    {
      exercise: {
        name: 'Burpee',
        type: ['total'],
        modality: 'reps',
        timePerStandardMeasure: 3,
        icon: 'burpee',
      },
      units: 10,
    },
  ],
  rounds: 2,
  estimatedTime: 300,
}

describe('IV-345: finishing the runner logs a completed session', () => {
  it('calls onComplete then onClose only when the last step is finished', () => {
    const onComplete = vi.fn()
    const onClose = vi.fn()
    render(
      <ActiveWorkoutRunner
        isOpen
        onClose={onClose}
        onComplete={onComplete}
        workout={workout}
        type="couplet"
        targetTime={300}
      />
    )
    for (let i = 0; i < 20 && !screen.queryByRole('button', { name: 'Finish workout' }); i++) {
      expect(onComplete).not.toHaveBeenCalled()
      fireEvent.click(screen.getByRole('button', { name: 'Next step' }))
    }
    fireEvent.click(screen.getByRole('button', { name: 'Finish workout' }))
    expect(onComplete).toHaveBeenCalledTimes(1)
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('closing early does not log a session', () => {
    const onComplete = vi.fn()
    render(
      <ActiveWorkoutRunner
        isOpen
        onClose={() => {}}
        onComplete={onComplete}
        workout={workout}
        type="couplet"
        targetTime={300}
      />
    )
    fireEvent.keyDown(document.activeElement ?? document.body, { key: 'Escape' })
    expect(onComplete).not.toHaveBeenCalled()
  })
})
