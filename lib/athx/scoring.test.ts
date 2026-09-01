import { describe, it, expect } from 'vitest'
import {
  inverseEpley,
  strengthTotal,
  enduranceDistance,
  metconTime,
  metconTimeFromSplits,
} from './scoring'
import { METCON_TRANSITION_SEC } from './format-2026'

describe('inverseEpley', () => {
  it('returns 1RM unchanged for 1 rep', () => {
    expect(inverseEpley(100, 1)).toBeCloseTo(100)
  })

  it('estimates squat 3RM from 1RM', () => {
    // 1RM=110 → 3RM = 110 / (1 + 3/30) = 110 / 1.1 = 100
    expect(inverseEpley(110, 3)).toBeCloseTo(100)
  })

  it('estimates deadlift 5RM from 1RM', () => {
    // 1RM=140 → 5RM = 140 / (1 + 5/30) = 140 / 1.1667 ≈ 120
    expect(inverseEpley(140, 5)).toBeCloseTo(120, 0)
  })

  it('returns 0 for 0 input', () => {
    expect(inverseEpley(0, 3)).toBe(0)
  })
})

describe('strengthTotal', () => {
  it('sums loads mode: press1RM + estimated squat3RM + estimated deadlift5RM', () => {
    const result = strengthTotal({
      press1RM: 60,
      squat: { value: 110, asRepMax: 1 }, // 1RM=110 → 3RM ≈ 100
      deadlift: { value: 140, asRepMax: 1 }, // 1RM=140 → 5RM ≈ 120
    })
    expect(result.pressLoad).toBeCloseTo(60)
    expect(result.squatLoad).toBeCloseTo(100)
    expect(result.deadliftLoad).toBeCloseTo(120, 0)
    expect(result.total).toBeCloseTo(280, 0)
  })

  it('uses direct 3RM squat entry without further conversion', () => {
    const result = strengthTotal({
      press1RM: 60,
      squat: { value: 100, asRepMax: 3 },
      deadlift: { value: 120, asRepMax: 5 },
    })
    expect(result.squatLoad).toBe(100)
    expect(result.deadliftLoad).toBe(120)
  })

  it('press load is always the 1RM value (no Epley)', () => {
    const result = strengthTotal({
      press1RM: 75,
      squat: { value: 100, asRepMax: 3 },
      deadlift: { value: 120, asRepMax: 5 },
    })
    expect(result.pressLoad).toBe(75)
  })

  it('returns 0 total for zero inputs without producing NaN', () => {
    const result = strengthTotal({
      press1RM: 0,
      squat: { value: 0, asRepMax: 1 },
      deadlift: { value: 0, asRepMax: 1 },
    })
    expect(result.total).toBe(0)
    expect(Number.isFinite(result.total)).toBe(true)
  })

  it('total equals sum of the three breakdown loads', () => {
    const result = strengthTotal({
      press1RM: 80,
      squat: { value: 120, asRepMax: 3 },
      deadlift: { value: 160, asRepMax: 5 },
    })
    expect(result.total).toBeCloseTo(result.pressLoad + result.squatLoad + result.deadliftLoad)
  })
})

describe('enduranceDistance', () => {
  it('returns a positive finite distance for typical paces', () => {
    const dist = enduranceDistance({ runPaceSecPerKm: 300, rowPaceSecPer500: 120 }, 'individual')
    expect(dist).toBeGreaterThan(0)
    expect(Number.isFinite(dist)).toBe(true)
  })

  it('returns whole metres (Math.round applied)', () => {
    const dist = enduranceDistance({ runPaceSecPerKm: 300, rowPaceSecPer500: 130 }, 'individual')
    expect(dist).toBe(Math.round(dist))
  })

  it('faster paces produce greater distance in the same 22 min', () => {
    const slow = enduranceDistance({ runPaceSecPerKm: 400, rowPaceSecPer500: 150 }, 'individual')
    const fast = enduranceDistance({ runPaceSecPerKm: 250, rowPaceSecPer500: 100 }, 'individual')
    expect(fast).toBeGreaterThan(slow)
  })

  it('individual (750m switch) and pro (1000m switch) both return positive distances', () => {
    const inputs = { runPaceSecPerKm: 300, rowPaceSecPer500: 130 }
    expect(enduranceDistance(inputs, 'individual')).toBeGreaterThan(0)
    expect(enduranceDistance(inputs, 'pro')).toBeGreaterThan(0)
  })

  it('very slow pace still returns finite positive distance (no division by zero)', () => {
    // 1800 s/km = 30 min/km — absurdly slow but valid input
    const dist = enduranceDistance({ runPaceSecPerKm: 1800, rowPaceSecPer500: 500 }, 'individual')
    expect(dist).toBeGreaterThan(0)
    expect(Number.isFinite(dist)).toBe(true)
  })

  it('distance stays at or below theoretical max (22 min at sprint pace)', () => {
    // At 2:00/km run and 1:30/500m row, still bounded by 22 min
    const dist = enduranceDistance({ runPaceSecPerKm: 120, rowPaceSecPer500: 90 }, 'pro')
    // 22 min at 2:00/km = 11km. Realistically less due to transitions
    expect(dist).toBeLessThan(12000)
  })
})

describe('metconTime', () => {
  const standardRates = {
    skiCalPerMin: 16,
    gtohRepsPerMin: 12,
    sandbagSec: 60,
    boxRepsPerMin: 20,
    lungeSec: 90,
    burpeeSec: 90,
  }

  it('typical male athlete finishes under 1500s cap', () => {
    const result = metconTime(standardRates, 'individual', 'M')
    expect(result.capped).toBe(false)
    expect(result.seconds).toBeGreaterThan(0)
    expect(result.seconds).toBeLessThanOrEqual(1500)
  })

  it('caps at exactly 1500s when athlete is over time', () => {
    const slowRates = {
      skiCalPerMin: 3,
      gtohRepsPerMin: 3,
      sandbagSec: 300,
      boxRepsPerMin: 3,
      lungeSec: 300,
      burpeeSec: 300,
    }
    const result = metconTime(slowRates, 'individual', 'M')
    expect(result.capped).toBe(true)
    expect(result.seconds).toBe(1500)
  })

  it('female finishes faster than male given the same rate (fewer ski cals)', () => {
    const maleResult = metconTime(standardRates, 'individual', 'M')
    const femaleResult = metconTime(standardRates, 'individual', 'F')
    expect(femaleResult.seconds).toBeLessThan(maleResult.seconds)
  })

  it('returns a whole number of seconds', () => {
    const result = metconTime(standardRates, 'individual', 'M')
    expect(result.seconds).toBe(Math.round(result.seconds))
  })

  it('does not return NaN for valid inputs', () => {
    const result = metconTime(standardRates, 'individual', 'M')
    expect(Number.isFinite(result.seconds)).toBe(true)
  })

  it('pro and individual give same time (load differences are display-only in Tier A)', () => {
    const indiv = metconTime(standardRates, 'individual', 'M')
    const pro = metconTime(standardRates, 'pro', 'M')
    expect(indiv.seconds).toBe(pro.seconds)
  })
})

describe('metconTimeFromSplits', () => {
  const standardSplits = {
    ski1Sec: 200,
    gtohSec: 150,
    sandbagSec: 60,
    boxSec: 60,
    lungeSec: 90,
    burpeeSec: 90,
    ski2Sec: 200,
  }

  it('adds the same station-transition allowance as the rates path', () => {
    const workTime = Object.values(standardSplits).reduce((a, b) => a + b, 0)
    const result = metconTimeFromSplits(standardSplits)
    expect(result.seconds).toBe(workTime + 6 * METCON_TRANSITION_SEC)
  })

  it('caps at exactly 1500s when splits sum over time', () => {
    const slowSplits = {
      ski1Sec: 400,
      gtohSec: 400,
      sandbagSec: 400,
      boxSec: 400,
      lungeSec: 400,
      burpeeSec: 400,
      ski2Sec: 400,
    }
    const result = metconTimeFromSplits(slowSplits)
    expect(result.capped).toBe(true)
    expect(result.seconds).toBe(1500)
  })

  it('agrees with metconTime when the two describe the same effort', () => {
    const fromRates = metconTime(
      {
        skiCalPerMin: 16,
        gtohRepsPerMin: 12,
        sandbagSec: 60,
        boxRepsPerMin: 20,
        lungeSec: 90,
        burpeeSec: 90,
      },
      'individual',
      'M'
    )
    const skiTime = (45 / 16) * 60
    const gtohTime = (30 / 12) * 60
    const boxTime = (30 / 20) * 60
    const fromSplits = metconTimeFromSplits({
      ski1Sec: skiTime,
      gtohSec: gtohTime,
      sandbagSec: 60,
      boxSec: boxTime,
      lungeSec: 90,
      burpeeSec: 90,
      ski2Sec: skiTime,
    })
    expect(fromSplits.seconds).toBe(fromRates.seconds)
  })
})
