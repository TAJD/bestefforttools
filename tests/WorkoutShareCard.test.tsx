import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { WorkoutShareCard } from '@/components/WorkoutShareCard'
import type { GeneratedWorkout } from '@/types/workouts'

const workout: GeneratedWorkout = {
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
    {
      exercise: {
        name: 'Air Squats',
        type: ['lower', 'total'],
        modality: 'reps',
        icon: 'arrow-down-up',
        equipment: 'Body weight',
        timePerStandardMeasure: 2,
      } as never,
      units: 18,
    },
  ],
  rounds: 3,
  estimatedTime: 360,
}

describe('WorkoutShareCard', () => {
  it('renders movements, brand header, and duration', () => {
    const { getByText } = render(
      <WorkoutShareCard workout={workout} type="couplet" focus="total" targetTime={6} />
    )
    expect(getByText(/Iron Volume/)).toBeTruthy()
    expect(getByText(/Push-ups/)).toBeTruthy()
    expect(getByText(/Air Squats/)).toBeTruthy()
    expect(getByText(/12 reps/)).toBeTruthy()
    expect(getByText(/18 reps/)).toBeTruthy()
    expect(getByText(/3 rounds/)).toBeTruthy()
  })

  it('shows the seed pill and seed-suffixed permalink when seed is provided', () => {
    const { getByText } = render(
      <WorkoutShareCard
        workout={workout}
        type="couplet"
        focus="total"
        targetTime={6}
        seed="abc123"
      />
    )
    expect(getByText(/Seed abc123/)).toBeTruthy()
    expect(getByText(/ironvolume\.com\/workout-generator\?seed=abc123/)).toBeTruthy()
  })

  it('omits the seed pill and seed query string when seed is null', () => {
    const { queryByText, getByText } = render(
      <WorkoutShareCard workout={workout} type="couplet" focus="total" targetTime={6} seed={null} />
    )
    expect(queryByText(/Seed [a-z0-9]+/)).toBeNull()
    expect(getByText('ironvolume.com/workout-generator')).toBeTruthy()
  })

  it('shows reps target instead of minutes target for totalreps', () => {
    const { getByText } = render(
      <WorkoutShareCard workout={workout} type="totalreps" focus="total" targetTime={150} />
    )
    expect(getByText(/150 reps target/)).toBeTruthy()
  })
})
