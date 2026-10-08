import type { BellCount, BellPosition, ComplexMovement } from '@/types/kettlebellComplex'
import { COMPLEX_MOVEMENTS } from './movements'
import { POSITION_HEIGHT } from './grammar'
import { LENGTHS, legalPeakHeights, legalSequences, type Sequence } from './space'

/**
 * Names are generated rather than drawn from the published complexes, which
 * keeps the tool clear of trademarked programme names.
 *
 * Every legal complex (bell count + ordered movements) gets exactly one name,
 * and every name decodes back to its complex. Reps are prescription, not
 * identity: the same chain keeps its name under any rep scheme. The mapping
 * follows the vocabulary order, so it changes with VOCAB_VERSION.
 */
export const ADJECTIVES = [
  'Long',
  'Cold',
  'Slow',
  'Quiet',
  'Blunt',
  'Steady',
  'Rough',
  'Bright',
  'Patient',
  'Narrow',
  'Deep',
  'Hard',
  'Grim',
  'Stark',
  'Bold',
  'Low',
  'High',
  'Still',
  'Dark',
  'Pale',
  'Broad',
  'Lean',
  'Dry',
  'Wild',
  'Late',
  'Early',
  'Silent',
  'Hollow',
  'Heavy',
  'Sharp',
  'Loyal',
  'Stern',
  'Keen',
  'Brave',
  'Calm',
  'Fierce',
  'Plain',
  'True',
  'Proud',
  'Red',
  'Grey',
  'Black',
  'White',
  'Old',
  'Young',
  'Tall',
  'Sober',
  'Weathered',
  'Hidden',
  'Honest',
  'Swift',
  'Gentle',
  'Austere',
  'Rugged',
  'Mellow',
  'Burly',
  'Hardy',
  'Gaunt',
  'Lone',
  'Vast',
  'Mild',
  'Fresh',
  'Solemn',
  'Wary',
  'Dour',
  'Crisp',
  'Rare',
  'Prime',
  'Humble',
  'Noble',
  'Sturdy',
  'Rigid',
  'Supple',
  'Spare',
  'Taut',
  'Tough',
  'Wiry',
  'Worn',
  'Sound',
  'Swollen',
  'Quick',
  'Idle',
  'Faint',
  'Firm',
  'Frank',
  'Gruff',
  'Grand',
  'Great',
  'Mighty',
  'Petty',
  'Rapt',
  'Rich',
  'Ripe',
  'Sage',
  'Sleek',
  'Spry',
  'Tidy',
  'Vivid',
  'Wise',
  'Zealous',
  'Ardent',
  'Bleak',
  'Brisk',
  'Candid',
  'Clear',
  'Craggy',
  'Crude',
  'Dense',
  'Devout',
  'Eager',
  'Even',
  'Fair',
  'Flinty',
  'Fond',
  'Gritty',
  'Grave',
  'Hale',
  'Hasty',
  'Humbler',
  'Jagged',
  'Level',
  'Lofty',
  'Meek',
  'Narrowed',
  'Obstinate',
  'Pointed',
  'Raw',
  'Resolute',
  'Rooted',
  'Scant',
] as const

export const MODIFIERS = [
  'Iron',
  'Salt',
  'Oak',
  'Stone',
  'Ash',
  'Tide',
  'Storm',
  'Winter',
  'Granite',
  'Copper',
  'Bronze',
  'Flint',
  'Cedar',
  'Harbour',
  'River',
  'North',
  'Frost',
  'Rain',
  'Wind',
  'Thunder',
  'Coal',
  'Slate',
  'Timber',
  'Cinder',
  'Ember',
  'Hearth',
  'Chalk',
  'Clay',
  'Brass',
  'Steel',
  'Lead',
  'Tin',
  'Pine',
  'Elm',
  'Birch',
  'Moor',
  'Fen',
  'Marsh',
  'Cliff',
  'Shale',
  'Basalt',
  'Ridge',
  'Valley',
  'Glacier',
  'Ocean',
  'Sea',
  'Quarry',
  'Mill',
  'Autumn',
  'Dawn',
  'Amber',
  'Aspen',
  'Barley',
  'Basil',
  'Beech',
  'Bramble',
  'Briar',
  'Cobalt',
  'Comet',
  'Cove',
  'Dune',
  'Fjord',
  'Garnet',
  'Gorse',
  'Gravel',
  'Hazel',
  'Heath',
  'Hickory',
  'Indigo',
  'Ivory',
  'Jasper',
  'Juniper',
  'Kelp',
  'Larch',
  'Lichen',
  'Linen',
  'Maple',
  'Meadow',
  'Nickel',
  'Onyx',
  'Orchard',
  'Pebble',
  'Pewter',
  'Prairie',
  'Quartz',
  'Reed',
  'Rowan',
  'Rust',
  'Sable',
  'Saffron',
  'Sand',
  'Sorrel',
  'Spruce',
  'Tallow',
  'Thistle',
  'Willow',
  'Yew',
  'Zinc',
  'Moss',
  'Walnut',
  'Alder',
  'Arrow',
  'Bay',
  'Bluebell',
  'Bog',
  'Bracken',
  'Brook',
  'Burrow',
  'Cable',
  'Canyon',
  'Castle',
  'Clover',
  'Comb',
  'Copse',
  'Creek',
  'Dale',
  'Dusk',
  'Fell',
  'Fern',
  'Field',
  'Firth',
  'Fleece',
  'Foam',
  'Forest',
  'Gale',
  'Glen',
  'Grove',
  'Gust',
  'Harrow',
  'Hill',
] as const

type NamedPeak = Exclude<BellPosition, 'ground'>

export const NOUNS: Record<NamedPeak, readonly string[]> = {
  hang: [
    'Undertow',
    'Ballast',
    'Anchor',
    'Tideline',
    'Furrow',
    'Pendulum',
    'Plumbline',
    'Sinker',
    'Mooring',
    'Current',
    'Riptide',
    'Trench',
    'Well',
    'Root',
    'Cellar',
    'Hold',
    'Bilge',
    'Sounding',
    'Drift',
    'Wake',
    'Reef',
    'Shoal',
    'Shingle',
    'Delta',
    'Estuary',
    'Sediment',
    'Bedrock',
    'Taproot',
    'Keystone',
    'Cairn',
    'Barrow',
    'Ditch',
  ],
  rack: [
    'Anvil',
    'Forge',
    'Foundry',
    'Keel',
    'Bulwark',
    'Hammer',
    'Bellows',
    'Crucible',
    'Hull',
    'Rampart',
    'Bastion',
    'Gate',
    'Shield',
    'Bracket',
    'Yoke',
    'Beam',
    'Girder',
    'Rivet',
    'Chain',
    'Winch',
    'Capstan',
    'Bollard',
    'Buttress',
    'Lintel',
    'Mortar',
    'Pier',
    'Jetty',
    'Wharf',
    'Dock',
    'Harness',
    'Plough',
    'Wagon',
  ],
  overhead: [
    'Ascent',
    'Summit',
    'Skyline',
    'Mast',
    'Beacon',
    'Spire',
    'Peak',
    'Crown',
    'Pinnacle',
    'Zenith',
    'Tower',
    'Crest',
    'Lighthouse',
    'Steeple',
    'Crag',
    'Eyrie',
    'Pillar',
    'Lantern',
    'Banner',
    'Standard',
    'Rigging',
    'Halyard',
    'Topmast',
    'Signal',
    'Arch',
    'Vault',
    'Canopy',
    'Horizon',
    'Cloudline',
    'Updraft',
    'Falcon',
    'Heron',
    'Bridge',
    'Gantry',
    'Obelisk',
    'Watchtower',
    'Belfry',
    'Turret',
    'Gable',
    'Parapet',
    'Rafter',
    'Ridgepole',
    'Weathervane',
    'Flagstaff',
    'Minaret',
    'Dome',
    'Cupola',
    'Ladder',
    'Aerie',
    'Alcove',
    'Altitude',
    'Antenna',
    'Aurora',
    'Balcony',
    'Bannerman',
    'Battlement',
    'Bluff',
    'Brow',
    'Cairnstone',
    'Campanile',
    'Citadel',
    'Clifftop',
    'Colonnade',
    'Columns',
    'Cornice',
    'Dormer',
    'Escarpment',
    'Flagpole',
    'Foothill',
    'Gantryway',
    'Highland',
    'Hilltop',
    'Keep',
    'Knoll',
    'Lookout',
    'Mesa',
    'Monolith',
    'Outcrop',
    'Overlook',
    'Pagoda',
    'Plateau',
    'Promontory',
    'Rooftop',
    'Sentinel',
    'Skylight',
    'Skywalk',
    'Stairway',
    'Stack',
    'Tableland',
    'Tarn',
    'Turbine',
    'Upland',
    'Vantage',
    'Watchfire',
    'Windvane',
    'Ziggurat',
  ],
}

const A = ADJECTIVES.length
const M = MODIFIERS.length
const namesFor = (peak: NamedPeak) => A * M * NOUNS[peak].length

/** Scatters consecutive complexes across the name space; must be coprime with every capacity. */
const STRIDE = 48271

function modInverse(a: number, m: number): number {
  let [oldR, r] = [a % m, m]
  let [oldS, s] = [1, 0]
  while (r !== 0) {
    const q = Math.floor(oldR / r)
    ;[oldR, r] = [r, oldR - q * r]
    ;[oldS, s] = [s, oldS - q * s]
  }
  return ((oldS % m) + m) % m
}

const mulMod = (a: number, b: number, m: number) => Number((BigInt(a) * BigInt(b)) % BigInt(m))

const peakOf = (sequence: Sequence): NamedPeak => {
  const peak = sequence.reduce<BellPosition>(
    (highest, movement) =>
      POSITION_HEIGHT[movement.to] > POSITION_HEIGHT[highest] ? movement.to : highest,
    'ground'
  )
  return peak === 'ground' ? 'hang' : peak
}

const PEAK_BY_HEIGHT: readonly NamedPeak[] = ['hang', 'hang', 'rack', 'overhead']

const vocabIndex = new Map(COMPLEX_MOVEMENTS.map((movement, index) => [movement.id, index]))

function compare(a: Sequence, b: Sequence): number {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    const diff = vocabIndex.get(a[i].id)! - vocabIndex.get(b[i].id)!
    if (diff !== 0) return diff
  }
  return a.length - b.length
}

const BELL_ORDER: readonly BellCount[] = ['single', 'double']

interface Block {
  bells: BellCount
  offset: number
  sequences: readonly Sequence[]
}

let groups: Record<NamedPeak, Block[]> | null = null

/** For each peak, its complexes as ordered blocks of (bells, length), with running offsets. */
function peakGroups(): Record<NamedPeak, Block[]> {
  if (groups) return groups
  const built: Record<NamedPeak, Block[]> = { hang: [], rack: [], overhead: [] }
  const offsets: Record<NamedPeak, number> = { hang: 0, rack: 0, overhead: 0 }
  for (const bells of BELL_ORDER) {
    for (const length of LENGTHS) {
      const byPeak: Record<NamedPeak, Sequence[]> = { hang: [], rack: [], overhead: [] }
      const heights = legalPeakHeights(bells, length)
      legalSequences(bells, length).forEach((sequence, i) => {
        byPeak[PEAK_BY_HEIGHT[heights[i]]].push(sequence)
      })
      for (const peak of Object.keys(byPeak) as NamedPeak[]) {
        if (byPeak[peak].length === 0) continue
        built[peak].push({ bells, offset: offsets[peak], sequences: byPeak[peak] })
        offsets[peak] += byPeak[peak].length
      }
    }
  }
  groups = built
  return built
}

/** Number of legal complexes that share each peak — the demand each name pool must meet. */
export function complexesPerPeak(): Record<NamedPeak, number> {
  const all = peakGroups()
  const total = (peak: NamedPeak) => all[peak].reduce((sum, b) => sum + b.sequences.length, 0)
  return { hang: total('hang'), rack: total('rack'), overhead: total('overhead') }
}

export const nameCapacity = namesFor

function indexOf(bells: BellCount, sequence: Sequence): { peak: NamedPeak; index: number } | null {
  const peak = peakOf(sequence)
  for (const block of peakGroups()[peak]) {
    if (block.bells !== bells || block.sequences[0].length !== sequence.length) continue
    let lo = 0
    let hi = block.sequences.length - 1
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      const order = compare(block.sequences[mid], sequence)
      if (order === 0) return { peak, index: block.offset + mid }
      if (order < 0) lo = mid + 1
      else hi = mid - 1
    }
  }
  return null
}

export function nameComplex(bells: BellCount, movements: readonly ComplexMovement[]): string {
  const found = indexOf(bells, movements)
  if (!found) throw new Error('Cannot name an illegal complex.')
  const capacity = namesFor(found.peak)
  const code = mulMod(found.index, STRIDE, capacity)
  const adjective = ADJECTIVES[code % A]
  const modifier = MODIFIERS[Math.floor(code / A) % M]
  const noun = NOUNS[found.peak][Math.floor(code / (A * M))]
  return `The ${adjective} ${modifier} ${noun}`
}

/** Inverse of nameComplex; null for a name no legal complex carries. */
export function complexFromName(
  name: string
): { bells: BellCount; movements: readonly ComplexMovement[] } | null {
  const match = /^The (\w+) (\w+) (\w+)$/.exec(name.trim())
  if (!match) return null
  const a = (ADJECTIVES as readonly string[]).indexOf(match[1])
  const m = (MODIFIERS as readonly string[]).indexOf(match[2])
  const peak = (Object.keys(NOUNS) as NamedPeak[]).find((p) => NOUNS[p].includes(match[3]))
  if (a < 0 || m < 0 || !peak) return null
  const capacity = namesFor(peak)
  const code = a + m * A + NOUNS[peak].indexOf(match[3]) * A * M
  const index = mulMod(code, modInverse(STRIDE, capacity), capacity)
  for (const block of peakGroups()[peak]) {
    const local = index - block.offset
    if (local >= 0 && local < block.sequences.length) {
      return { bells: block.bells, movements: block.sequences[local] }
    }
  }
  return null
}
