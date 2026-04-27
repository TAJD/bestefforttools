import { describe, it, expect } from 'vitest'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import { generateWorkout } from '@/lib/workoutGenerator'
import type { WorkoutGenConfig } from '@/types/workouts'

describe('seededRng', () => {
  describe('makeSeed', () => {
    it('returns a 6-character lowercase alphanumeric string', () => {
      for (let i = 0; i < 50; i++) {
        const seed = makeSeed()
        expect(seed).toMatch(/^[a-z0-9]{6}$/)
      }
    })
  })

  describe('isValidSeed', () => {
    it('accepts well-formed seeds', () => {
      expect(isValidSeed('abc123')).toBe(true)
      expect(isValidSeed('aaaaaa')).toBe(true)
      expect(isValidSeed('000000')).toBe(true)
    })

    it('rejects malformed input', () => {
      expect(isValidSeed('')).toBe(false)
      expect(isValidSeed('ABC123')).toBe(false) // uppercase
      expect(isValidSeed('abcd1')).toBe(false) // 5 chars
      expect(isValidSeed('abcd123')).toBe(false) // 7 chars
      expect(isValidSeed('abc-12')).toBe(false) // dash
      expect(isValidSeed(null)).toBe(false)
      expect(isValidSeed(undefined)).toBe(false)
      expect(isValidSeed(123456)).toBe(false)
    })
  })

  describe('rngFromSeed', () => {
    it('produces a Math.random-shaped function (returns [0, 1))', () => {
      const rng = rngFromSeed('abc123')
      for (let i = 0; i < 100; i++) {
        const v = rng()
        expect(v).toBeGreaterThanOrEqual(0)
        expect(v).toBeLessThan(1)
      }
    })

    it('is deterministic — same seed produces the same sequence', () => {
      const a = rngFromSeed('iron01')
      const b = rngFromSeed('iron01')
      const seqA = Array.from({ length: 10 }, () => a())
      const seqB = Array.from({ length: 10 }, () => b())
      expect(seqA).toEqual(seqB)
    })

    it('different seeds produce different sequences', () => {
      const a = rngFromSeed('seed01')
      const b = rngFromSeed('seed02')
      const first = [a(), a(), a()]
      const second = [b(), b(), b()]
      expect(first).not.toEqual(second)
    })
  })

  describe('integration with generateWorkout', () => {
    const baseConfig: WorkoutGenConfig = {
      focus: 'total',
      type: 'couplet',
      targetTime: 600,
      availableEquipment: ['Body weight', 'Dumbbell', 'Kettlebell'],
    }

    it('same seed + same config produces identical workout', () => {
      const seed = 'rep001'
      const a = generateWorkout({ ...baseConfig, rng: rngFromSeed(seed) })
      const b = generateWorkout({ ...baseConfig, rng: rngFromSeed(seed) })

      expect(a.movements.map((m) => m.exercise.name)).toEqual(
        b.movements.map((m) => m.exercise.name)
      )
      expect(a.movements.map((m) => m.units)).toEqual(b.movements.map((m) => m.units))
      expect(a.estimatedTime).toBe(b.estimatedTime)
      expect(a.rounds).toBe(b.rounds)
    })

    it('different seeds usually produce different workouts', () => {
      // "Usually" because two different seeds could collide on the same
      // movement set — assert across several pairs to keep the test strong
      // without being flaky.
      let differed = 0
      for (let i = 0; i < 10; i++) {
        const a = generateWorkout({ ...baseConfig, rng: rngFromSeed(`a${i}aaaa`) })
        const b = generateWorkout({ ...baseConfig, rng: rngFromSeed(`b${i}bbbb`) })
        const sameNames =
          JSON.stringify(a.movements.map((m) => m.exercise.name)) ===
          JSON.stringify(b.movements.map((m) => m.exercise.name))
        const sameUnits =
          JSON.stringify(a.movements.map((m) => m.units)) ===
          JSON.stringify(b.movements.map((m) => m.units))
        if (!sameNames || !sameUnits) differed++
      }
      expect(differed).toBeGreaterThanOrEqual(8) // allow up to 2 collisions
    })
  })
})
