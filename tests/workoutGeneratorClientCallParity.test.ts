import { describe, it, expect } from 'vitest'
import { generateWorkout } from '@/lib/workoutGenerator'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import type { WorkoutGenConfig } from '@/types/workouts'

describe('generateWorkout output parity for the client-side call in WorkoutGenerator.tsx', () => {
  const config: WorkoutGenConfig = {
    focus: 'total',
    type: 'couplet',
    targetTime: 600,
    availableEquipment: ['Body weight', 'Dumbbell', 'Kettlebell'],
  }
  const seed = 'iv290f'

  it('matches the exact response /api/workouts produced for a fixed seed', () => {
    const resolvedSeed = isValidSeed(seed) ? seed : makeSeed()
    const workout = generateWorkout({ ...config, rng: rngFromSeed(resolvedSeed) })

    expect({ ...workout, seed: resolvedSeed }).toEqual({
      movements: [
        {
          exercise: {
            name: 'Push up, row, clean and press',
            type: ['total', 'upper', 'lower'],
            modality: 'reps',
            timePerStandardMeasure: 15,
            minUnits: 5,
            maxUnits: 10,
            icon: 'dumbbell',
            equipment: ['Dumbbell', 'Kettlebell', 'Sandbag'],
            intensityTier: 'heavy',
            contraindications: ['back', 'shoulder', 'wrist'],
          },
          units: 8,
        },
        {
          exercise: {
            name: 'Broad Jump',
            type: ['total', 'lower'],
            modality: 'reps',
            timePerStandardMeasure: 4,
            minUnits: 5,
            maxUnits: 10,
            icon: 'arrow-down-up',
            equipment: 'Body weight',
            intensityTier: 'medium',
            contraindications: ['knee'],
          },
          units: 7,
        },
      ],
      rounds: 4,
      estimatedTime: 592,
      seed: 'iv290f',
    })
  })

  it('mints a fresh seed when none is supplied, same as the route did', () => {
    const resolvedSeed = isValidSeed(undefined) ? undefined : makeSeed()
    expect(resolvedSeed).toMatch(/^[a-z0-9]{6}$/)
    const workout = generateWorkout({ ...config, rng: rngFromSeed(resolvedSeed!) })
    expect(workout.movements.length).toBeGreaterThan(0)
  })
})
