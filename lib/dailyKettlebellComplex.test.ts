import { describe, expect, it } from 'vitest'

import { getDailyKettlebellComplex } from './dailyKettlebellComplex'
import { VOCAB_VERSION } from './kettlebellComplex/movements'
import { decodeComplexSetup, encodeComplexSetup } from './kettlebellComplex/shareLink'
import { generateComplex, isLegalSequence } from './kettlebellComplex/solver'
import { rngFromSeed } from './seededRng'

const DATES = Array.from({ length: 366 }, (_, i) => {
  const d = new Date(Date.UTC(2026, 0, 1 + i))
  return d.toISOString().slice(0, 10)
})

describe('getDailyKettlebellComplex', () => {
  it('is deterministic for a date', () => {
    expect(getDailyKettlebellComplex('2026-10-04')).toEqual(getDailyKettlebellComplex('2026-10-04'))
  })

  it('varies from day to day', () => {
    const names = new Set(DATES.slice(0, 60).map((d) => getDailyKettlebellComplex(d).complex.name))
    expect(names.size).toBeGreaterThan(30)
  })

  it('produces a legal two-to-five movement complex every day of the year', () => {
    DATES.forEach((dateKey) => {
      const { complex, setup } = getDailyKettlebellComplex(dateKey)
      expect(complex.steps).toHaveLength(setup.length)
      expect(setup.length).toBeGreaterThanOrEqual(2)
      expect(setup.length).toBeLessThanOrEqual(5)
      expect(isLegalSequence(complex.steps.map((s) => s.movement))).toBe(true)
    })
  })

  it('stamps the setup with the seed and the current movement list version', () => {
    const { seed, setup } = getDailyKettlebellComplex('2026-10-04')
    expect(setup.seed).toBe(seed)
    expect(setup.vocabVersion).toBe(VOCAB_VERSION)
  })

  it('replays through a generator link to the same complex', () => {
    DATES.slice(0, 30).forEach((dateKey) => {
      const { complex, setup } = getDailyKettlebellComplex(dateKey)
      const decoded = decodeComplexSetup(new URLSearchParams(encodeComplexSetup(setup)))
      const replay = generateComplex({
        bells: decoded.bells!,
        length: decoded.length!,
        repScheme: decoded.repScheme!,
        baseReps: decoded.baseReps!,
        exclude: decoded.exclude,
        rng: rngFromSeed(decoded.seed!),
      })
      expect(replay.name).toBe(complex.name)
    })
  })
})
