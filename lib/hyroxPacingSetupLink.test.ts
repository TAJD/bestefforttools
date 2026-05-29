import { describe, it, expect } from 'vitest'
import { decodePacingSetup, encodePacingSetup, hasPacingSetupParams } from './hyroxPacingSetupLink'

describe('hyroxPacingSetupLink', () => {
  it('round-trips open division at 1:30:00', () => {
    const qs = encodePacingSetup({ goalSeconds: 5400, biasPercent: 0, division: 'open' })
    const params = new URLSearchParams(qs)
    expect(hasPacingSetupParams(params)).toBe(true)
    const decoded = decodePacingSetup(params)
    expect(decoded.goalSeconds).toBe(5400)
    expect(decoded.biasPercent).toBe(0)
    expect(decoded.division).toBe('open')
  })

  it('round-trips pro division with positive bias', () => {
    const qs = encodePacingSetup({ goalSeconds: 4200, biasPercent: 10, division: 'pro' })
    const decoded = decodePacingSetup(new URLSearchParams(qs))
    expect(decoded.goalSeconds).toBe(4200)
    expect(decoded.biasPercent).toBe(10)
    expect(decoded.division).toBe('pro')
  })

  it('round-trips doubles division with negative bias', () => {
    const qs = encodePacingSetup({ goalSeconds: 6300, biasPercent: -15, division: 'doubles' })
    const decoded = decodePacingSetup(new URLSearchParams(qs))
    expect(decoded.division).toBe('doubles')
    expect(decoded.biasPercent).toBe(-15)
  })

  it('round-trips adaptive division', () => {
    const qs = encodePacingSetup({ goalSeconds: 7200, biasPercent: 0, division: 'adaptive' })
    const decoded = decodePacingSetup(new URLSearchParams(qs))
    expect(decoded.division).toBe('adaptive')
  })

  it('rejects goalSeconds below 1800', () => {
    const params = new URLSearchParams('pace=1&pg=1799&pb=0&pd=0')
    const decoded = decodePacingSetup(params)
    expect(decoded.goalSeconds).toBeUndefined()
  })

  it('rejects goalSeconds above 10800', () => {
    const params = new URLSearchParams('pace=1&pg=10801&pb=0&pd=0')
    const decoded = decodePacingSetup(params)
    expect(decoded.goalSeconds).toBeUndefined()
  })

  it('rejects bias below -20', () => {
    const params = new URLSearchParams('pace=1&pg=5400&pb=-21&pd=0')
    const decoded = decodePacingSetup(params)
    expect(decoded.biasPercent).toBeUndefined()
  })

  it('rejects bias above 20', () => {
    const params = new URLSearchParams('pace=1&pg=5400&pb=21&pd=0')
    const decoded = decodePacingSetup(params)
    expect(decoded.biasPercent).toBeUndefined()
  })

  it('rejects division index out of range', () => {
    const params = new URLSearchParams('pace=1&pg=5400&pb=0&pd=99')
    const decoded = decodePacingSetup(params)
    expect(decoded.division).toBeUndefined()
  })

  it('detects gate param', () => {
    expect(hasPacingSetupParams(new URLSearchParams('pace=1'))).toBe(true)
  })

  it('returns false when gate is absent', () => {
    expect(hasPacingSetupParams(new URLSearchParams('pg=5400&pb=0&pd=0'))).toBe(false)
  })

  it('returns false for empty params', () => {
    expect(hasPacingSetupParams(new URLSearchParams(''))).toBe(false)
  })

  it('returns empty object when params absent', () => {
    expect(decodePacingSetup(new URLSearchParams(''))).toEqual({})
  })
})
