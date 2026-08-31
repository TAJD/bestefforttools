import { describe, it, expect } from 'vitest'
import { encodeComplexSetup, decodeComplexSetup, type ComplexSetup } from './shareLink'

const setup: ComplexSetup = {
  bells: 'double',
  length: 5,
  repScheme: 'ascending',
  baseReps: 3,
  exclude: ['overhead', 'lunge'],
  seed: 'abc123',
}

const decode = (query: string) => decodeComplexSetup(new URLSearchParams(query))

describe('complex share link', () => {
  it('round-trips a full setup', () => {
    expect(decode(encodeComplexSetup(setup))).toEqual(setup)
  })

  it('omits the exclusion key when nothing is excluded', () => {
    const query = encodeComplexSetup({ ...setup, exclude: [] })
    expect(query).not.toContain('x=')
    expect(decode(query).exclude).toBeUndefined()
  })

  it('ignores an unknown bell count', () => {
    expect(decode('b=triple').bells).toBeUndefined()
  })

  it('ignores a length outside 3-5', () => {
    expect(decode('n=2').length).toBeUndefined()
    expect(decode('n=6').length).toBeUndefined()
    expect(decode('n=4').length).toBe(4)
  })

  it('ignores a rep count outside 1-20', () => {
    expect(decode('reps=0').baseReps).toBeUndefined()
    expect(decode('reps=21').baseReps).toBeUndefined()
  })

  it('drops unknown exclusion tags but keeps the valid ones', () => {
    expect(decode('x=overhead,bogus,lunge').exclude).toEqual(['overhead', 'lunge'])
  })

  it('drops the exclusion key when no tag is recognised', () => {
    expect(decode('x=bogus').exclude).toBeUndefined()
  })

  it('de-duplicates repeated tags', () => {
    expect(decode('x=lunge,lunge').exclude).toEqual(['lunge'])
  })

  it('ignores a malformed seed', () => {
    expect(decode('seed=NOTASEED!').seed).toBeUndefined()
    expect(decode('seed=abc123').seed).toBe('abc123')
  })

  it('returns an empty setup for an empty query', () => {
    expect(decode('')).toEqual({})
  })
})
