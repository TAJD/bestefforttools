import { describe, it, expect } from 'vitest'
import { slugify } from '@/lib/slugify'

describe('slugify', () => {
  it('lowercases and replaces spaces with dashes', () => {
    expect(slugify('Training Science')).toBe('training-science')
  })

  it('collapses multiple spaces/punctuation into a single dash', () => {
    expect(slugify('Mind & Body  Training')).toBe('mind-body-training')
  })

  it('trims leading and trailing dashes', () => {
    expect(slugify('  HYROX ')).toBe('hyrox')
  })

  it('leaves already-hyphenated/numeric labels unchanged', () => {
    expect(slugify('21-15-9')).toBe('21-15-9')
  })
})
