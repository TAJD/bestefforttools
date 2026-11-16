import { describe, expect, it } from 'vitest'
import { generateWorkout } from '@/lib/workoutGenerator'
import { rngFromSeed } from '@/lib/seededRng'
import type {
  Equipment,
  GeneratedWorkout,
  WorkoutFocus,
  WorkoutGenConfig,
  WorkoutType,
} from '@/types/workouts'

const EQUIPMENT: Equipment[] = [
  'Body weight',
  'Dumbbell',
  'Kettlebell',
  'Barbell',
  'Bands',
  'Medicine ball',
]
const FOCUSES: WorkoutFocus[] = ['total', 'upper', 'lower']
const SEEDS = Array.from({ length: 120 }, (_, i) => `s${i}`)

const make = (seed: string, overrides: Partial<WorkoutGenConfig>): GeneratedWorkout =>
  generateWorkout({
    focus: 'total',
    type: 'couplet',
    targetTime: 600,
    availableEquipment: EQUIPMENT,
    rng: rngFromSeed(seed),
    ...overrides,
  })

const totalUnits = (w: GeneratedWorkout) =>
  w.rounds * w.movements.reduce((sum, m) => sum + m.units, 0)

describe('EMOM work fits inside the interval (IV-399)', () => {
  it('never prescribes more than 60% of an interval', () => {
    for (const seed of SEEDS) {
      for (const focus of FOCUSES) {
        for (const emomMode of ['single', 'alternating', 'combo'] as const) {
          for (const emomIntervalMinutes of [1, 2, 3]) {
            const { emom } = make(seed, {
              focus,
              type: 'emom',
              emomMode,
              emomIntervalMinutes,
              emomTotalMinutes: 12,
            })
            for (const round of emom!.schedule) {
              const seconds = round.reduce(
                (sum, m) => sum + m.units * m.exercise.timePerStandardMeasure,
                0
              )
              expect(seconds).toBeLessThanOrEqual(emom!.intervalSeconds * 0.6)
            }
          }
        }
      }
    }
  })
})

describe('progressive overload (IV-400)', () => {
  it('never reduces total work and usually adds some', () => {
    let increased = 0
    let total = 0
    for (const seed of SEEDS) {
      for (const type of ['couplet', 'triplet'] as WorkoutType[]) {
        const plain = make(seed, { type })
        const loaded = make(seed, { type, overloadFactor: 0.025 })
        expect(loaded.rounds).toBe(plain.rounds)
        expect(totalUnits(loaded)).toBeGreaterThanOrEqual(totalUnits(plain))
        if (totalUnits(loaded) > totalUnits(plain)) increased++
        total++
      }
    }
    expect(increased / total).toBeGreaterThan(0.9)
  })

  it('leaves 21-15-9 at 21', () => {
    for (const seed of SEEDS.slice(0, 20)) {
      const workout = make(seed, { type: '21-15-9', overloadFactor: 0.025 })
      expect(workout.movements.every((m) => m.units === 21)).toBe(true)
    }
  })
})

describe('couplets and triplets stay near the time box (IV-405)', () => {
  it.each([240, 300, 600, 1200, 1800])('%i seconds', (targetTime) => {
    for (const seed of SEEDS) {
      for (const focus of FOCUSES) {
        for (const type of ['couplet', 'triplet'] as WorkoutType[]) {
          const { estimatedTime } = make(seed, { focus, type, targetTime })
          expect(estimatedTime).toBeLessThanOrEqual(targetTime * 1.1)
          expect(estimatedTime).toBeGreaterThanOrEqual(targetTime * 0.85)
        }
      }
    }
  })
})
