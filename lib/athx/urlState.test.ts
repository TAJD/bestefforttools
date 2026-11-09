import { describe, it, expect } from 'vitest'
import { encodeAthxState, decodeAthxState, hasAthxStateParams, DEFAULT_INPUTS } from './urlState'
import type { AthleteInputs } from './types'

const SAMPLE: AthleteInputs = {
  division: 'pro',
  gender: 'F',
  lifts: {
    press1RM: 55,
    squat: { value: 90, asRepMax: 3 },
    deadlift: { value: 110, asRepMax: 5 },
  },
  endurance: { runPaceSecPerKm: 270, rowPaceSecPer500: 115 },
  metcon: {
    mode: 'rates',
    rates: {
      skiCalPerMin: 18,
      gtohRepsPerMin: 14,
      sandbagSec: 55,
      boxRepsPerMin: 22,
      lungeSec: 80,
      burpeeSec: 85,
    },
    splits: {
      ski1Sec: 140,
      gtohSec: 130,
      sandbagSec: 55,
      boxSec: 80,
      lungeSec: 80,
      burpeeSec: 85,
      ski2Sec: 140,
    },
  },
}

describe('encodeAthxState / decodeAthxState round-trip', () => {
  it('encodes and decodes division and gender', () => {
    const qs = encodeAthxState(SAMPLE)
    const decoded = decodeAthxState(new URLSearchParams(qs))
    expect(decoded.division).toBe(SAMPLE.division)
    expect(decoded.gender).toBe(SAMPLE.gender)
  })

  it('encodes and decodes lift values', () => {
    const qs = encodeAthxState(SAMPLE)
    const decoded = decodeAthxState(new URLSearchParams(qs))
    expect(decoded.lifts.press1RM).toBe(55)
    expect(decoded.lifts.squat.value).toBe(90)
    expect(decoded.lifts.squat.asRepMax).toBe(3)
    expect(decoded.lifts.deadlift.value).toBe(110)
    expect(decoded.lifts.deadlift.asRepMax).toBe(5)
  })

  it('encodes and decodes endurance paces', () => {
    const qs = encodeAthxState(SAMPLE)
    const decoded = decodeAthxState(new URLSearchParams(qs))
    expect(decoded.endurance.runPaceSecPerKm).toBe(270)
    expect(decoded.endurance.rowPaceSecPer500).toBe(115)
  })

  it('encodes and decodes metcon rates mode', () => {
    const qs = encodeAthxState(SAMPLE)
    const decoded = decodeAthxState(new URLSearchParams(qs))
    expect(decoded.metcon.mode).toBe('rates')
    expect(decoded.metcon.rates.skiCalPerMin).toBe(18)
    expect(decoded.metcon.rates.gtohRepsPerMin).toBe(14)
    expect(decoded.metcon.rates.sandbagSec).toBe(55)
    expect(decoded.metcon.rates.boxRepsPerMin).toBe(22)
    expect(decoded.metcon.rates.lungeSec).toBe(80)
    expect(decoded.metcon.rates.burpeeSec).toBe(85)
  })

  it('includes a v= version stamp', () => {
    const qs = encodeAthxState(SAMPLE)
    const params = new URLSearchParams(qs)
    expect(params.get('v')).toBeTruthy()
  })
})

describe('hasAthxStateParams', () => {
  it('returns true when athx sentinel is present', () => {
    const qs = encodeAthxState(SAMPLE)
    expect(hasAthxStateParams(new URLSearchParams(qs))).toBe(true)
  })

  it('returns false for empty params', () => {
    expect(hasAthxStateParams(new URLSearchParams(''))).toBe(false)
  })

  it('returns false for unrelated params', () => {
    expect(hasAthxStateParams(new URLSearchParams('pace=1&pg=5400'))).toBe(false)
  })
})

describe('decodeAthxState — bounded-int rejection', () => {
  it('rejects out-of-range lift value and falls back to default', () => {
    const params = new URLSearchParams('athx=1&p1=9999')
    const decoded = decodeAthxState(params)
    expect(decoded.lifts.press1RM).toBe(DEFAULT_INPUTS.lifts.press1RM)
  })

  it('rejects non-numeric value and falls back to default', () => {
    const params = new URLSearchParams('athx=1&p1=abc')
    const decoded = decodeAthxState(params)
    expect(decoded.lifts.press1RM).toBe(DEFAULT_INPUTS.lifts.press1RM)
  })
})

describe('decodeAthxState — version honour', () => {
  it('decodes a v=1 encoded URL correctly', () => {
    const qs = encodeAthxState(DEFAULT_INPUTS)
    const params = new URLSearchParams(qs)
    expect(params.get('v')).toBe('1')
    const decoded = decodeAthxState(params)
    expect(decoded.division).toBe(DEFAULT_INPUTS.division)
  })
})

describe('IV-348: lift precision', () => {
  it('round-trips 0.5 kg lifts', () => {
    const inputs: AthleteInputs = {
      ...SAMPLE,
      lifts: {
        press1RM: 62.5,
        squat: { value: 102.5, asRepMax: 3 },
        deadlift: { value: 140.5, asRepMax: 5 },
      },
    }
    const decoded = decodeAthxState(new URLSearchParams(encodeAthxState(inputs)))
    expect(decoded.lifts.press1RM).toBe(62.5)
    expect(decoded.lifts.squat.value).toBe(102.5)
    expect(decoded.lifts.deadlift.value).toBe(140.5)
  })
})
