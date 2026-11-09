import { describe, it, expect } from 'vitest'
import { hyroxRoundsSteps } from '@/components/hyrox/HyroxResult'
import type { DimensionedExercise } from '@/types/hyrox'

describe('hyroxRoundsSteps', () => {
  it('lists every exercise in every round with its amount and unit', () => {
    const exercises = [
      { name: 'SkiErg', amountPerRound: 400, unit: 'distance' },
      { name: 'Wall Balls', amountPerRound: 20, unit: 'reps' },
    ] as unknown as DimensionedExercise[]
    const steps = hyroxRoundsSteps(2, exercises)
    expect(steps).toEqual([
      { label: 'Round 1 of 2', detail: '400 m SkiErg' },
      { label: 'Round 1 of 2', detail: '20 reps Wall Balls' },
      { label: 'Round 2 of 2', detail: '400 m SkiErg' },
      { label: 'Round 2 of 2', detail: '20 reps Wall Balls' },
    ])
  })
})
