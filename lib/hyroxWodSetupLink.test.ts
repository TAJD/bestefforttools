import { describe, it, expect } from 'vitest'
import { decodeWodSetup, encodeWodSetup, hasWodSetupParams } from './hyroxWodSetupLink'

describe('hyroxWodSetupLink', () => {
  it('round-trips an AMRAP setup', () => {
    const qs = encodeWodSetup({
      format: 'amrap',
      exerciseIds: [1, 5, 7],
      durationMinutes: 15,
    })
    const params = new URLSearchParams(qs)
    expect(hasWodSetupParams(params)).toBe(true)
    const decoded = decodeWodSetup(params)
    expect(decoded.format).toBe('amrap')
    expect(decoded.exerciseIds).toEqual([1, 5, 7])
    expect(decoded.durationMinutes).toBe(15)
  })

  it('round-trips an EMOM setup', () => {
    const qs = encodeWodSetup({
      format: 'emom',
      exerciseIds: [2, 7],
      durationMinutes: 10,
      intervalSeconds: 75,
    })
    const decoded = decodeWodSetup(new URLSearchParams(qs))
    expect(decoded.format).toBe('emom')
    expect(decoded.intervalSeconds).toBe(75)
  })

  it('round-trips an intervals setup', () => {
    const qs = encodeWodSetup({
      format: 'intervals',
      exerciseIds: [3, 4, 7],
      workSeconds: 45,
      restSeconds: 15,
      totalRounds: 10,
    })
    const decoded = decodeWodSetup(new URLSearchParams(qs))
    expect(decoded.format).toBe('intervals')
    expect(decoded.workSeconds).toBe(45)
    expect(decoded.restSeconds).toBe(15)
    expect(decoded.totalRounds).toBe(10)
  })

  it('drops out-of-range numeric params', () => {
    const params = new URLSearchParams('wod=1&wf=a&wm=999&wi=1')
    const decoded = decodeWodSetup(params)
    expect(decoded.format).toBe('amrap')
    expect(decoded.durationMinutes).toBeUndefined()
    expect(decoded.intervalSeconds).toBeUndefined()
  })

  it('returns empty when params are absent', () => {
    expect(hasWodSetupParams(new URLSearchParams(''))).toBe(false)
    expect(decodeWodSetup(new URLSearchParams(''))).toEqual({})
  })

  it('deduplicates exercise ids', () => {
    const decoded = decodeWodSetup(new URLSearchParams('wod=1&wf=a&we=1,1,3,3,5'))
    expect(decoded.exerciseIds).toEqual([1, 3, 5])
  })

  it('omits format-irrelevant timing fields when encoding', () => {
    // AMRAP has all timing fields populated by defaults but only `wm` is relevant.
    const amrapQs = encodeWodSetup({
      format: 'amrap',
      exerciseIds: [1, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
    })
    const amrapKeys = Array.from(new URLSearchParams(amrapQs).keys()).sort()
    expect(amrapKeys).toEqual(['we', 'wf', 'wm', 'wod'])

    const tabataQs = encodeWodSetup({
      format: '21-15-9',
      exerciseIds: [1, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
    })
    expect(Array.from(new URLSearchParams(tabataQs).keys()).sort()).toEqual(['we', 'wf', 'wod'])

    const emomQs = encodeWodSetup({
      format: 'emom',
      exerciseIds: [1, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
    })
    expect(Array.from(new URLSearchParams(emomQs).keys()).sort()).toEqual([
      'we',
      'wf',
      'wi',
      'wm',
      'wod',
    ])

    const intervalsQs = encodeWodSetup({
      format: 'intervals',
      exerciseIds: [1, 2],
      durationMinutes: 12,
      intervalSeconds: 60,
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 8,
    })
    expect(Array.from(new URLSearchParams(intervalsQs).keys()).sort()).toEqual([
      'we',
      'wf',
      'wn',
      'wod',
      'wr',
      'ww',
    ])
  })
})
