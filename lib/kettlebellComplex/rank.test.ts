import { describe, expect, it } from 'vitest'
import { peakName, rankerFor } from './rank'
import { LENGTHS, legalSequences, sequenceKey } from './space'

describe('rankerFor', () => {
  it.each((['single', 'double'] as const).flatMap((b) => LENGTHS.map((l) => [b, l] as const)))(
    'ranks and unranks %s-bell length-%i complexes in enumeration order',
    (bells, length) => {
      const byPeak = { hang: [], rack: [], overhead: [] } as Record<
        'hang' | 'rack' | 'overhead',
        ReturnType<typeof legalSequences>[number][]
      >
      legalSequences(bells, length).forEach((sequence) => byPeak[peakName(sequence)].push(sequence))
      for (const peak of ['hang', 'rack', 'overhead'] as const) {
        const ranker = rankerFor(bells, length, peak)
        expect(ranker.total()).toBe(byPeak[peak].length)
        byPeak[peak]
          .filter((_, i) => i % 37 === 0)
          .forEach((sequence) => {
            const rank = ranker.rank(sequence)
            expect(rank).toBe(byPeak[peak].indexOf(sequence))
            expect(sequenceKey(ranker.unrank(rank!))).toBe(sequenceKey(sequence))
          })
      }
    },
    20_000
  )

  it('refuses to rank a sequence outside the block', () => {
    const [first] = legalSequences('single', 3)
    expect(rankerFor('single', 3, 'overhead').rank([...first].reverse())).toBeNull()
  })
})
