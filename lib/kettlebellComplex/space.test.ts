import { describe, it, expect } from 'vitest'
import { canAppend, hasEnoughPositions, isLegalSequence } from './grammar'
import { LENGTHS, legalSequences, sequenceKey, vocabularyFor } from './space'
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

describe('legalSequences', () => {
  it.each((['single', 'double'] as const).flatMap((b) => LENGTHS.map((l) => [b, l] as const)))(
    'matches the canAppend grammar exactly for %s bells, length %i',
    (bells, length) => {
      const fast = legalSequences(bells, length)
      expect(fast.map(sequenceKey)).toEqual(reference(bells, length))
      fast.forEach((sequence) => expect(isLegalSequence(sequence)).toBe(true))
    },
    60000
  )

  it('keeps doubles to doubles-compatible movements', () => {
    legalSequences('double', 4).forEach((sequence) =>
      sequence.forEach((movement) => expect(movement.doublesCompatible).toBe(true))
    )
  })
})
