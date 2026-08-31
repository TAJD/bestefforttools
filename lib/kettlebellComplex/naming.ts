import type { BellPosition } from '@/types/kettlebellComplex'

const ADJECTIVES = [
  'Long',
  'Cold',
  'Iron',
  'Slow',
  'Quiet',
  'Blunt',
  'Steady',
  'Rough',
  'Bright',
  'Patient',
  'Narrow',
  'Deep',
]

const NOUNS: Record<Exclude<BellPosition, 'ground'>, string[]> = {
  hang: ['Undertow', 'Ballast', 'Anchor', 'Tideline', 'Furrow'],
  rack: ['Anvil', 'Forge', 'Foundry', 'Keel', 'Bulwark'],
  overhead: ['Ascent', 'Summit', 'Skyline', 'Mast', 'Beacon'],
}

/**
 * Names are generated rather than drawn from the published complexes, which
 * keeps the tool clear of trademarked programme names.
 */
export function nameComplex(peak: BellPosition, rng: () => number): string {
  const nouns = peak === 'ground' ? NOUNS.hang : NOUNS[peak]
  const adjective = ADJECTIVES[Math.floor(rng() * ADJECTIVES.length)]
  const noun = nouns[Math.floor(rng() * nouns.length)]
  return `The ${adjective} ${noun}`
}
