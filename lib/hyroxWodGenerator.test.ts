import { describe, it, expect } from 'vitest'
import { generateHyroxWod } from './hyroxWodGenerator'
import { WorkoutValidationError } from './hyroxWorkoutGenerator'
import { HYROX_EXERCISES } from './hyroxExerciseData'
import type { HyroxWod215, HyroxWodAmrap, HyroxWodEmom, HyroxWodIntervals } from '@/types/hyrox'

const sample = (n: number) => HYROX_EXERCISES.slice(0, n)
const seededRng = () => {
  let seed = 1
  return () => {
    seed = (seed * 1664525 + 1013904223) % 2 ** 32
    return seed / 2 ** 32
  }
}

describe('generateHyroxWod', () => {
  describe('amrap', () => {
    it('produces a prescription per selected station', () => {
      const wod = generateHyroxWod(
        { format: 'amrap', exercises: sample(3), durationMinutes: 15 },
        seededRng()
      ) as HyroxWodAmrap

      expect(wod.format).toBe('amrap')
      expect(wod.durationMinutes).toBe(15)
      expect(wod.prescriptions.length).toBe(3)
      wod.prescriptions.forEach((p) => {
        expect(p.amount).toBeGreaterThan(0)
        expect(p.name.length).toBeGreaterThan(0)
      })
    })

    it('rejects fewer than 2 stations', () => {
      expect(() => generateHyroxWod({ format: 'amrap', exercises: sample(1) })).toThrow(
        WorkoutValidationError
      )
    })

    it('rejects more than 4 stations', () => {
      expect(() => generateHyroxWod({ format: 'amrap', exercises: sample(5) })).toThrow(
        WorkoutValidationError
      )
    })

    it('rejects out-of-range duration', () => {
      expect(() =>
        generateHyroxWod({ format: 'amrap', exercises: sample(2), durationMinutes: 0 })
      ).toThrow(WorkoutValidationError)
      expect(() =>
        generateHyroxWod({ format: 'amrap', exercises: sample(2), durationMinutes: 999 })
      ).toThrow(WorkoutValidationError)
    })
  })

  describe('emom', () => {
    it('builds a rotation with caps respected', () => {
      const wod = generateHyroxWod(
        {
          format: 'emom',
          exercises: sample(3),
          durationMinutes: 10,
          intervalSeconds: 60,
        },
        seededRng()
      ) as HyroxWodEmom

      expect(wod.format).toBe('emom')
      expect(wod.totalMinutes).toBe(10)
      expect(wod.intervalSeconds).toBe(60)
      expect(wod.rotation.length).toBe(3)
      // No prescription should exceed the upperLimit * standardMeasure of its source.
      wod.rotation.forEach((p) => {
        const ex = HYROX_EXERCISES.find((e) => e.name === p.name)!
        expect(p.amount).toBeLessThanOrEqual(ex.upperLimit * ex.standardMeasure)
      })
    })

    it('rejects out-of-range interval', () => {
      expect(() =>
        generateHyroxWod({
          format: 'emom',
          exercises: sample(2),
          durationMinutes: 10,
          intervalSeconds: 5,
        })
      ).toThrow(WorkoutValidationError)
    })
  })

  describe('21-15-9', () => {
    it('emits three descending rounds', () => {
      const wod = generateHyroxWod(
        { format: '21-15-9', exercises: sample(2) },
        seededRng()
      ) as HyroxWod215

      expect(wod.format).toBe('21-15-9')
      expect(wod.rounds.map((r) => r.reps)).toEqual([21, 15, 9])
      wod.rounds.forEach((r) => {
        expect(r.prescriptions.length).toBe(2)
        r.prescriptions.forEach((p) => expect(p.amount).toBeGreaterThan(0))
      })
      // Amount should descend across rounds for the same station.
      const station0 = wod.rounds.map((r) => r.prescriptions[0].amount)
      expect(station0[0]).toBeGreaterThanOrEqual(station0[1])
      expect(station0[1]).toBeGreaterThanOrEqual(station0[2])
    })

    it('rejects more than 3 stations', () => {
      expect(() => generateHyroxWod({ format: '21-15-9', exercises: sample(4) })).toThrow(
        WorkoutValidationError
      )
    })
  })

  describe('intervals', () => {
    it('generates a rotation with the requested timing', () => {
      const wod = generateHyroxWod(
        {
          format: 'intervals',
          exercises: sample(3),
          workSeconds: 45,
          restSeconds: 15,
          totalRounds: 6,
        },
        seededRng()
      ) as HyroxWodIntervals

      expect(wod.format).toBe('intervals')
      expect(wod.workSeconds).toBe(45)
      expect(wod.restSeconds).toBe(15)
      expect(wod.totalRounds).toBe(6)
      expect(wod.rotation.length).toBe(3)
    })

    it('rejects out-of-range work seconds', () => {
      expect(() =>
        generateHyroxWod({
          format: 'intervals',
          exercises: sample(2),
          workSeconds: 5,
          restSeconds: 15,
          totalRounds: 8,
        })
      ).toThrow(WorkoutValidationError)
    })
  })

  describe('prescription volumes', () => {
    const wallBalls = HYROX_EXERCISES.find((e) => e.name === 'Wall Balls')!
    const skiErg = HYROX_EXERCISES.find((e) => e.name === 'SkiErg')!
    const sledPush = HYROX_EXERCISES.find((e) => e.name === 'Sled Push')!

    it('snaps round volumes to half-round-base increments and never below the round base', () => {
      for (let run = 0; run < 25; run++) {
        const wod = generateHyroxWod(
          { format: 'amrap', exercises: [skiErg, sledPush, wallBalls] },
          seededRng()
        ) as HyroxWodAmrap
        wod.prescriptions.forEach((p) => {
          const ex = HYROX_EXERCISES.find((e) => e.name === p.name)!
          const base = ex.wodRoundBase ?? ex.standardMeasure
          if (ex.unit === 'rep') {
            expect(Number.isInteger(p.amount)).toBe(true)
          } else {
            expect(p.amount % (base / 2)).toBe(0)
          }
          expect(p.amount).toBeGreaterThanOrEqual(base)
        })
      }
    })

    it('never prescribes fractional reps for rep-unit stations across many seeds', () => {
      for (let run = 0; run < 200; run++) {
        const wod = generateHyroxWod(
          { format: 'amrap', exercises: [wallBalls, skiErg] },
          seededRng()
        ) as HyroxWodAmrap
        const wb = wod.prescriptions.find((p) => p.name === 'Wall Balls')!
        expect(Number.isInteger(wb.amount)).toBe(true)
      }
    })

    it('every AMRAP prescription meets or exceeds its round base for every station', () => {
      const rng = seededRng()
      const groups = [HYROX_EXERCISES.slice(0, 4), HYROX_EXERCISES.slice(4, 8)]
      for (const group of groups) {
        for (let run = 0; run < 15; run++) {
          const wod = generateHyroxWod({ format: 'amrap', exercises: group }, rng) as HyroxWodAmrap
          wod.prescriptions.forEach((p) => {
            const src = HYROX_EXERCISES.find((e) => e.name === p.name)!
            expect(p.amount).toBeGreaterThanOrEqual(src.wodRoundBase ?? src.standardMeasure)
          })
        }
      }
    })

    it('keeps 21-15-9 rep stations literal and snaps distance stations', () => {
      const wod = generateHyroxWod(
        { format: '21-15-9', exercises: [wallBalls, skiErg] },
        seededRng()
      ) as HyroxWod215
      wod.rounds.forEach((round) => {
        const wb = round.prescriptions.find((p) => p.name === 'Wall Balls')!
        const ski = round.prescriptions.find((p) => p.name === 'SkiErg')!
        expect(wb.amount).toBe(round.reps)
        expect(ski.amount % 50).toBe(0)
      })
    })

    it('prescribes a realistic wall-ball count for a 60s EMOM', () => {
      const wod = generateHyroxWod(
        { format: 'emom', exercises: [wallBalls, skiErg], intervalSeconds: 60 },
        seededRng()
      ) as HyroxWodEmom
      const wb = wod.rotation.find((p) => p.name === 'Wall Balls')!
      expect(wb.amount).toBeGreaterThanOrEqual(10)
      expect(wb.amount).toBeLessThanOrEqual(20)
    })
  })

  it('rejects unknown format at runtime', () => {
    expect(() =>
      generateHyroxWod({ format: 'bogus' as unknown as 'amrap', exercises: sample(2) })
    ).toThrow(WorkoutValidationError)
  })
})
