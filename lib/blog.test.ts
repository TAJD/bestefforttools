import { describe, it, expect } from 'vitest'
import { resolveTaxonomyLabel } from '@/lib/blog'

describe('resolveTaxonomyLabel', () => {
  const getAll = () => ['Training Science', 'HYROX']

  it('resolves a slugified URL param back to its original label', () => {
    expect(resolveTaxonomyLabel('training-science', getAll)).toBe('Training Science')
  })

  it('is case-insensitive', () => {
    expect(resolveTaxonomyLabel('HYROX', getAll)).toBe('HYROX')
  })

  it('still resolves a legacy space-encoded slug (pre-slugify indexed URLs)', () => {
    expect(resolveTaxonomyLabel('training%20science', getAll)).toBe('Training Science')
    expect(resolveTaxonomyLabel('training science', getAll)).toBe('Training Science')
  })

  it('returns undefined for no match', () => {
    expect(resolveTaxonomyLabel('nonexistent', getAll)).toBeUndefined()
  })
})
