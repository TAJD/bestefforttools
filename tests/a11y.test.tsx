import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'
import { render } from '@testing-library/react'
import type { GeneratedWorkout } from '@/types/workouts'

import { WorkoutShareCard } from '@/components/WorkoutShareCard'
import { ContinueLastSession } from '@/components/ContinueLastSession'

const fakeWorkout: GeneratedWorkout = {
  movements: [
    {
      exercise: {
        name: 'Push-ups',
        type: ['upper', 'total'],
        modality: 'reps',
        icon: 'arrow-down-up',
        equipment: 'Body weight',
        timePerStandardMeasure: 2,
      } as never,
      units: 12,
    },
  ],
  rounds: 3,
  estimatedTime: 360,
}

describe('Accessibility (axe-core)', () => {
  it('WorkoutShareCard has no detectable a11y violations', async () => {
    const { container } = render(
      <WorkoutShareCard
        workout={fakeWorkout}
        type="couplet"
        focus="total"
        targetTime={6}
        seed="abc123"
      />
    )
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('ContinueLastSession is empty when there is no history (renders nothing — trivially clean)', async () => {
    const { container } = render(<ContinueLastSession />)
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })
})
