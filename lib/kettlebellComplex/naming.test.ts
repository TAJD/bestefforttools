import { describe, it, expect } from 'vitest'
import {
  ADJECTIVES,
  MODIFIERS,
  NOUNS,
  complexFromName,
  complexesPerPeak,
  nameCapacity,
  nameComplex,
} from './naming'
import { LENGTHS, legalSequences, sequenceKey } from './space'
import { generateComplex } from './solver'
import { rngFromSeed } from '@/lib/seededRng'
import type { BellCount } from '@/types/kettlebellComplex'

const BELLS: BellCount[] = ['single', 'double']
const NAME_SHAPE = /^The [A-Z][a-z]+ [A-Z][a-z]+ [A-Z][a-z]+$/

describe('nameComplex', () => {
  it('gives sampled legal complexes distinct names that decode back to them', () => {
    const seen = new Map<string, string>()
    for (const bells of BELLS) {
      for (const length of LENGTHS) {
        legalSequences(bells, length)
          .filter((_, i) => i % 41 === 0)
          .forEach((sequence) => {
            const name = nameComplex(bells, sequence)
            const identity = `${bells}:${sequenceKey(sequence)}`
            expect(seen.get(name), `${name} reused`).toBeUndefined()
            seen.set(name, identity)
            const decoded = complexFromName(name)
            expect(decoded && `${decoded.bells}:${sequenceKey(decoded.movements)}`).toBe(identity)
          })
      }
    }
    expect(seen.size).toBeGreaterThan(10000)
  }, 20_000)

  it('has room in every name pool for the complexes that share its peak', () => {
    const demand = complexesPerPeak()
    for (const peak of Object.keys(demand) as (keyof typeof demand)[]) {
      expect(nameCapacity(peak)).toBeGreaterThanOrEqual(demand[peak])
    }
  })

  it('keeps every name pool at most 80% full so new movements have room', () => {
    const demand = complexesPerPeak()
    for (const peak of Object.keys(demand) as (keyof typeof demand)[]) {
      expect(demand[peak] / nameCapacity(peak), peak).toBeLessThanOrEqual(0.8)
    }
  })

  it.each([
    ['single', 4, false, 'golden1', 'The Grey Steel Skylight'],
    ['single', 5, true, 'golden2', 'The Loyal Coal Eyrie'],
    ['double', 3, true, 'golden3', 'The White North Arch'],
    ['double', 4, false, 'golden4', 'The Petty Tallow Shield'],
  ] as const)(
    'pins %s-bell length-%i (variations %s) seed %s to %s — bump VOCAB_VERSION if this changes',
    (bells, length, variations, seed, name) => {
      const complex = generateComplex({
        bells,
        length,
        variations,
        baseReps: 5,
        repScheme: 'flat',
        rng: rngFromSeed(seed),
      })
      expect(complex.name).toBe(name)
    }
  )

  it('uses each word once across all lists, as a single capitalised word', () => {
    const words = [...ADJECTIVES, ...MODIFIERS, ...Object.values(NOUNS).flat()]
    expect(new Set(words).size).toBe(words.length)
    words.forEach((word) => expect(word).toMatch(/^[A-Z][a-z]+$/))
  })

  it('names the chain, not the seed or the reps', () => {
    const base = { bells: 'single' as const, length: 4 }
    const complexes = Array.from({ length: 200 }, (_, i) =>
      generateComplex({
        ...base,
        baseReps: 1 + (i % 10),
        repScheme: (['flat', 'ascending', 'descending'] as const)[i % 3],
        rng: rngFromSeed(`name-seed-${i}`),
      })
    )
    const byChain = new Map<string, Set<string>>()
    complexes.forEach((complex) => {
      const key = complex.steps.map((step) => step.movement.id).join('>')
      byChain.set(key, (byChain.get(key) ?? new Set()).add(complex.name))
      expect(complex.name).toMatch(NAME_SHAPE)
    })
    byChain.forEach((names) => expect(names.size).toBe(1))
  })

  it('refuses to name an illegal complex', () => {
    const [first] = legalSequences('single', 3)
    expect(() => nameComplex('single', [...first].reverse())).toThrow()
  })
})

describe('complexFromName', () => {
  it.each(['', 'The Iron Keel', 'The Cold Iron Nothing', 'A Cold Iron Keel', 'The Cold Keel Iron'])(
    'returns null for %j',
    (name) => {
      expect(complexFromName(name)).toBeNull()
    }
  )
})
