import { describe, it, expect } from 'vitest'
import {
  generateHyroxTransitionWorkout,
  generateHyroxGenericWorkout,
} from '@/lib/hyroxWorkoutGenerator'
import { generateHyroxWod } from '@/lib/hyroxWodGenerator'
import { lookupSeedTable, SEED_TABLE_CONFIG } from '@/lib/hyroxSeedTable'
import { HYROX_SEED_TABLE } from '@/lib/hyroxSeedTable.generated'
import { HYROX_EXERCISES, TIME_BOXES } from '@/lib/hyroxExerciseData'
import { rngFromSeed } from '@/lib/seededRng'

/**
 * Pins the exact output of the generator calls that replaced the former
 * /api/hyroxworkouts, /api/hyroxgeneric, and /api/hyroxwod fetch calls in
 * HyroxTransitionModal, HyroxGenericModal, and HyroxWodModal — proving the
 * client-side direct-call migration (IV-291) is behaviorally identical to
 * what those routes used to return for the same seed.
 */
describe('hyrox client-call parity', () => {
  it('transition workout matches the pinned baseline for a fixed seed', () => {
    const workout = generateHyroxTransitionWorkout({
      selectedTimeBox: TIME_BOXES[0],
      selectedHyroxExercise: HYROX_EXERCISES[0],
      percentageRaceDistance: 0.5,
      running: true,
      strictTransitions: true,
      rng: rngFromSeed('iv291t'),
    })

    expect(workout).toEqual({
      totalTimeRound: 17,
      exercises: [
        { name: 'Running', amountPerRound: 500, unit: 'distance' },
        { name: 'SkiErg', amountPerRound: 500, unit: 'distance' },
        { name: 'Running', amountPerRound: 500, unit: 'distance' },
        { name: 'Sled Push', amountPerRound: 10, unit: 'distance' },
        { name: 'Running', amountPerRound: 500, unit: 'distance' },
        { name: 'Sled Pull', amountPerRound: 10, unit: 'distance' },
      ],
      rounds: 2,
      restPeriodSeconds: 105,
      totalTimeWithRest: 20.5,
    })
  })

  it('generic workout matches the pinned baseline for a fixed seed (GA fallback path)', () => {
    const genericExercises = HYROX_EXERCISES.filter((ex) => [5, 6, 7, 8, 9].includes(ex.id))
    const workout = generateHyroxGenericWorkout(
      TIME_BOXES[0],
      4,
      genericExercises,
      true,
      rngFromSeed('iv291g')
    )

    expect(workout).toEqual({
      totalTimeRound: 16.1,
      exercises: [
        { name: 'Farmers Carry', amountPerRound: 10, unit: 'distance' },
        { name: 'Wall Balls', amountPerRound: 40, unit: 'rep' },
        { name: 'Rowing', amountPerRound: 600, unit: 'distance' },
        { name: 'Sandbag Lunges', amountPerRound: 10, unit: 'distance' },
        { name: 'Running', amountPerRound: 300, unit: 'distance' },
      ],
      rounds: 2,
      restPeriodSeconds: 120,
      totalTimeWithRest: 20.1,
    })
  })

  it('generic workout with the default modal config hits the precomputed seed table for a fixed seed', () => {
    const hit = lookupSeedTable({
      table: HYROX_SEED_TABLE,
      selectedTimeBox: SEED_TABLE_CONFIG.selectedTimeBox,
      exerciseCount: SEED_TABLE_CONFIG.exerciseCount,
      availableExercises: SEED_TABLE_CONFIG.availableExercises,
      includeRunning: SEED_TABLE_CONFIG.includeRunning,
      requestedSeed: 'bldsdh',
    })

    expect(hit).toEqual({
      seed: 'bldsdh',
      workout: HYROX_SEED_TABLE.bldsdh,
    })
    expect(hit?.workout).toBeDefined()
  })

  it('WOD workout matches the pinned baseline for a fixed seed', () => {
    const wodExercises = HYROX_EXERCISES.filter((ex) => [1, 2, 3].includes(ex.id))
    const workout = generateHyroxWod(
      { format: 'amrap', exercises: wodExercises, durationMinutes: 12 },
      rngFromSeed('iv291w')
    )

    expect(workout).toEqual({
      format: 'amrap',
      durationMinutes: 12,
      prescriptions: [
        { name: 'Sled Push', amount: 50, unit: 'distance' },
        { name: 'Sled Pull', amount: 37.5, unit: 'distance' },
        { name: 'SkiErg', amount: 200, unit: 'distance' },
      ],
    })
  })
})
