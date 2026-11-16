import { describe, expect, it } from 'vitest'
import { generateWorkout } from '@/lib/workoutGenerator'
import { rngFromSeed } from '@/lib/seededRng'
import { EXERCISE_LIST_VERSION } from '@/lib/workoutConstants'
import { hydrateFromUrl } from '@/lib/workoutGeneratorUrlHydration'

const GOLDEN: Record<number, string[]> = {
  2: [
    'a1b2c3 Goblet Squat Heartbeatx10, Squatx14, Cleanx17 / 7',
    'zz9yx8 Cleanx8, Thrusterx6, Deadliftx9 / 10',
    'golden Goblet Squat Heartbeatx6, Deadliftx22, 4 count flutter kickx17 / 6',
  ],
  3: [
    'a1b2c3 Goblet Squat Heartbeatx10, Squatx14, Cleanx17 / 7',
    'zz9yx8 Cleanx7, Thrusterx5, Deadliftx9 / 11',
    'golden Goblet Squat Heartbeatx7, Deadliftx25, 4 count flutter kickx21 / 5',
  ],
  4: [
    'a1b2c3 Goblet Squat Heartbeatx12, Squatx16, Cleanx19 / 6',
    'zz9yx8 Cleanx20, Thrusterx14, Deadliftx24 / 4',
    'golden Goblet Squat Heartbeatx7, Deadliftx25, 4 count flutter kickx21 / 5',
  ],
  5: [
    'a1b2c3 Goblet Squat Heartbeatx13, Squatx17, Goblet Squatx20 / 5',
    'zz9yx8 Cleanx19, Mountain climberx17, Deadliftx22 / 5',
    'golden Goblet Squat Heartbeatx7, Thrusterx25, Kick throughx21 / 4',
  ],
}

const fingerprint = (seed: string) => {
  const workout = generateWorkout({
    focus: 'total',
    type: 'triplet',
    targetTime: 900,
    availableEquipment: ['Body weight', 'Dumbbell', 'Kettlebell', 'Barbell'],
    rng: rngFromSeed(seed),
  })
  const movements = workout.movements.map((m) => `${m.exercise.name}x${m.units}`).join(', ')
  return `${seed} ${movements} / ${workout.rounds}`
}

describe('EXERCISE_LIST_VERSION', () => {
  it('pins what seeds produce — bump the version and add a golden entry if this changes', () => {
    expect(GOLDEN[EXERCISE_LIST_VERSION]).toBeDefined()
    expect(['a1b2c3', 'zz9yx8', 'golden'].map(fingerprint)).toEqual(GOLDEN[EXERCISE_LIST_VERSION])
  })

  it('flags seed links without the current version as stale', () => {
    const stale = (qs: string) => hydrateFromUrl(new URLSearchParams(qs)).staleSeed
    expect(stale('seed=abc123')).toBe(true)
    expect(stale('seed=abc123&v=1')).toBe(true)
    expect(stale(`seed=abc123&v=${EXERCISE_LIST_VERSION}`)).toBe(false)
    expect(stale('f=total')).toBe(false)
  })
})
