import { todayDateKey } from './dailyDateKey'
import { VOCAB_VERSION } from './kettlebellComplex/movements'
import type { ComplexSetup } from './kettlebellComplex/shareLink'
import { generateComplex } from './kettlebellComplex/solver'
import { LENGTHS } from './kettlebellComplex/space'
import { deriveSeed, rngFromSeed } from './seededRng'
import type { BellCount, GeneratedComplex, RepScheme } from '@/types/kettlebellComplex'

export interface DailyKettlebellComplex {
  /** UTC calendar day this complex belongs to, as YYYY-MM-DD. */
  dateKey: string
  seed: string
  setup: ComplexSetup
  complex: GeneratedComplex
}

const BELLS: BellCount[] = ['single', 'double']
const BASE_REPS: Record<RepScheme, number[]> = {
  descending: [5, 6, 8],
  flat: [3, 5],
  ascending: [3, 4],
}
const SCHEMES = Object.keys(BASE_REPS) as RepScheme[]

function pick<T>(items: readonly T[], rng: () => number): T {
  return items[Math.floor(rng() * items.length)]
}

function pickSetup(dateKey: string, seed: string): ComplexSetup {
  const rng = rngFromSeed(`daily-kettlebell-setup-${dateKey}`)
  const bells = pick(BELLS, rng)
  const length = pick(LENGTHS, rng)
  const repScheme = pick(SCHEMES, rng)
  const baseReps = pick(BASE_REPS[repScheme], rng)
  return {
    bells,
    length,
    repScheme,
    baseReps,
    exclude: [],
    variations: false,
    seed,
    vocabVersion: VOCAB_VERSION,
  }
}

/**
 * The shared kettlebell complex of the day. Deterministic: the same dateKey
 * gives the same setup, seed and complex. The setup and seed encode to a
 * generator link that replays exactly this complex.
 */
export function getDailyKettlebellComplex(
  dateKey: string = todayDateKey()
): DailyKettlebellComplex {
  const seed = deriveSeed(`daily-kettlebell-${dateKey}`)
  const setup = pickSetup(dateKey, seed)
  const complex = generateComplex({
    bells: setup.bells,
    length: setup.length,
    repScheme: setup.repScheme,
    baseReps: setup.baseReps,
    exclude: setup.exclude,
    variations: setup.variations,
    rng: rngFromSeed(seed),
  })
  return { dateKey, seed, setup, complex }
}
