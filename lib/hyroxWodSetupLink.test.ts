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
})
