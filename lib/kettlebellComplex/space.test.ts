import { describe, it, expect } from 'vitest'
import { canAppend, hasEnoughPositions, isLegalSequence } from './grammar'
import { LENGTHS, legalSequences, sequenceKey, vocabularyFor } from './space'
import { rankerFor } from './rank'
import type { BellCount, ComplexMovement } from '@/types/kettlebellComplex'

function reference(bells: BellCount, length: number): string[] {
  const vocabulary = vocabularyFor(bells)
  const out: string[] = []
  const path: ComplexMovement[] = []
  const walk = () => {
    if (path.length === length) {
      if (hasEnoughPositions(path)) out.push(sequenceKey(path))
      return
    }
    for (const candidate of vocabulary) {
      if (!canAppend(path, candidate, length)) continue
      path.push(candidate)
      walk()
      path.pop()
    }
  }
  walk()
  return out
}

const SHORT = (['single', 'double'] as const).flatMap((b) =>
  LENGTHS.filter((l) => l < 5).map((l) => [b, l] as const)
)

describe('legalSequences', () => {
  it.each(SHORT)(
    'matches the canAppend grammar exactly for %s bells, length %i',
    (bells, length) => {
      const fast = legalSequences(bells, length)
      expect(fast.map(sequenceKey)).toEqual(reference(bells, length))
      fast.forEach((sequence) => expect(isLegalSequence(sequence)).toBe(true))
    }
  )

  it.each(['single', 'double'] as const)(
    'agrees with the counting ranker at length 5 for %s bells, with sampled legality',
    (bells) => {
      const fast = legalSequences(bells, 5)
      const counted = (['hang', 'rack', 'overhead'] as const).reduce(
        (sum, peak) => sum + rankerFor(bells, 5, peak).total(),
        0
      )
      expect(fast.length).toBe(counted)
      fast
        .filter((_, i) => i % 101 === 0)
        .forEach((sequence) => expect(isLegalSequence(sequence)).toBe(true))
    }
  )

  it('keeps doubles to doubles-compatible movements', () => {
    legalSequences('double', 4).forEach((sequence) =>
      sequence.forEach((movement) => expect(movement.doublesCompatible).toBe(true))
    )
  })
})
