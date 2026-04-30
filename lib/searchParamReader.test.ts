import { describe, it, expect } from 'vitest'
import { readBoundedInt } from './searchParamReader'

describe('readBoundedInt', () => {
  it('returns the integer when in range', () => {
    expect(readBoundedInt(new URLSearchParams('n=12'), 'n', 1, 60)).toBe(12)
  })

  it('rounds non-integers', () => {
    expect(readBoundedInt(new URLSearchParams('n=12.7'), 'n', 1, 60)).toBe(13)
  })

  it('returns undefined when key is missing', () => {
    expect(readBoundedInt(new URLSearchParams(''), 'n', 1, 60)).toBeUndefined()
  })

  it('returns undefined when value is non-numeric', () => {
    expect(readBoundedInt(new URLSearchParams('n=foo'), 'n', 1, 60)).toBeUndefined()
  })

  it('returns undefined when below min', () => {
    expect(readBoundedInt(new URLSearchParams('n=0'), 'n', 1, 60)).toBeUndefined()
  })

  it('returns undefined when above max', () => {
    expect(readBoundedInt(new URLSearchParams('n=999'), 'n', 1, 60)).toBeUndefined()
  })

  it('accepts boundary values', () => {
    expect(readBoundedInt(new URLSearchParams('n=1'), 'n', 1, 60)).toBe(1)
    expect(readBoundedInt(new URLSearchParams('n=60'), 'n', 1, 60)).toBe(60)
  })

  it('accepts 0 when the range allows it', () => {
    expect(readBoundedInt(new URLSearchParams('n=0'), 'n', 0, 60)).toBe(0)
  })
})
