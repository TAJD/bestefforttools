import type { BellCount, MovementTag, RepScheme } from '@/types/kettlebellComplex'
import { isValidSeed } from '@/lib/seededRng'
import { readBoundedInt } from '@/lib/searchParamReader'
import { MAX_LENGTH, MIN_LENGTH } from './grammar'
import { VOCAB_VERSION } from './movements'

export interface ComplexSetup {
  bells: BellCount
  length: number
  repScheme: RepScheme
  baseReps: number
  exclude: MovementTag[]
  /** Every variant in the draw; false keeps figureheads only (the default). */
  variations: boolean
  seed: string
  vocabVersion?: number
}

const BELLS: Record<string, BellCount> = { s: 'single', d: 'double' }
const SCHEMES: Record<string, RepScheme> = {
  desc: 'descending',
  flat: 'flat',
  asc: 'ascending',
}
const TAGS: MovementTag[] = [
  'overhead',
  'ballistic',
  'ballistic-loop',
  'high-grip',
  'lunge',
  'core',
]

const codeFor = <T extends string>(map: Record<string, T>, value: T): string =>
  Object.keys(map).find((key) => map[key] === value) ?? ''

export function encodeComplexSetup(setup: ComplexSetup): string {
  const params = new URLSearchParams()
  params.set('b', codeFor(BELLS, setup.bells))
  params.set('n', String(setup.length))
  params.set('r', codeFor(SCHEMES, setup.repScheme))
  params.set('reps', String(setup.baseReps))
  if (setup.exclude.length > 0) params.set('x', setup.exclude.join(','))
  params.set('var', setup.variations ? '1' : '0')
  params.set('seed', setup.seed)
  params.set('v', String(VOCAB_VERSION))
  return params.toString()
}

export function decodeComplexSetup(params: URLSearchParams): Partial<ComplexSetup> {
  const setup: Partial<ComplexSetup> = {}

  const bells = BELLS[params.get('b') ?? '']
  if (bells) setup.bells = bells

  const length = readBoundedInt(params, 'n', MIN_LENGTH, MAX_LENGTH)
  if (length !== undefined) setup.length = length

  const repScheme = SCHEMES[params.get('r') ?? '']
  if (repScheme) setup.repScheme = repScheme

  const baseReps = readBoundedInt(params, 'reps', 1, 20)
  if (baseReps !== undefined) setup.baseReps = baseReps

  const raw = params.get('x')
  if (raw) {
    const exclude = raw
      .split(',')
      .filter((tag): tag is MovementTag => TAGS.includes(tag as MovementTag))
    if (exclude.length > 0) setup.exclude = [...new Set(exclude)]
  }

  const variations = params.get('var')
  if (variations === '1' || variations === '0') setup.variations = variations === '1'

  const seed = params.get('seed')
  if (isValidSeed(seed)) setup.seed = seed

  const vocabVersion = readBoundedInt(params, 'v', 1, Number.MAX_SAFE_INTEGER)
  if (vocabVersion !== undefined) setup.vocabVersion = vocabVersion

  return setup
}

/**
 * A seed only reproduces its complex against the movement list it was drawn
 * from. Links from before stamping carry no version and count as stale.
 */
export function isStaleLink(setup: Partial<ComplexSetup>): boolean {
  return setup.seed !== undefined && setup.vocabVersion !== VOCAB_VERSION
}
