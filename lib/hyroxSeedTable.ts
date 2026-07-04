import { HYROX_EXERCISES, TIME_BOXES } from './hyroxExerciseData'
import { HyroxExercise, HyroxWorkout, TimeBox } from '../types/hyrox'

export interface SeedTableConfig {
  selectedTimeBox: TimeBox
  exerciseCount: number
  availableExercises: HyroxExercise[]
  includeRunning: boolean
}

// The exact config HyroxGenericModal renders before the user touches any
// control. Precomputing GA results for this config at build time skips the
// genetic-algorithm solve for the most common "open modal, click Generate"
// cold-start request — the one case IV-45's runtime LRU cache can't help
// with, since a fresh visitor doesn't yet have a cached seed.
export const SEED_TABLE_CONFIG: SeedTableConfig = {
  selectedTimeBox: TIME_BOXES[0],
  exerciseCount: 3,
  availableExercises: HYROX_EXERCISES.slice(0, 4),
  includeRunning: false,
}

function matchesSeedTableConfig(
  selectedTimeBox: TimeBox,
  exerciseCount: number,
  availableExercises: HyroxExercise[],
  includeRunning: boolean
): boolean {
  const cfg = SEED_TABLE_CONFIG
  if (selectedTimeBox.value !== cfg.selectedTimeBox.value) return false
  if (exerciseCount !== cfg.exerciseCount) return false
  if (includeRunning !== cfg.includeRunning) return false

  const ids = availableExercises.map((ex) => ex.id).sort((a, b) => a - b)
  const cfgIds = cfg.availableExercises.map((ex) => ex.id).sort((a, b) => a - b)
  return ids.length === cfgIds.length && ids.every((id, i) => id === cfgIds[i])
}

const SEED_TABLE_SIZE = 20

// Fixed 6-char [a-z0-9] seeds (matches isValidSeed) so the precomputed table
// can be consulted directly by seed lookup, and so a request with no seed can
// be handed a random one of these instead of paying for a fresh GA solve.
export const SEED_TABLE_SEEDS: string[] = Array.from(
  { length: SEED_TABLE_SIZE },
  (_, i) => `bldsd${i.toString(36)}`
)

export type HyroxSeedTable = Record<string, HyroxWorkout>

export interface SeedTableLookupRequest {
  table: HyroxSeedTable
  selectedTimeBox: TimeBox
  exerciseCount: number
  availableExercises: HyroxExercise[]
  includeRunning: boolean
  requestedSeed: string | undefined
  rng?: () => number
}

/**
 * Consults the precomputed table for the default config. Returns null if the
 * request doesn't match the default config, or if a requested seed isn't one
 * of the precomputed entries (a live GA solve is required in that case).
 */
export function lookupSeedTable(
  req: SeedTableLookupRequest
): { seed: string; workout: HyroxWorkout } | null {
  const { table, selectedTimeBox, exerciseCount, availableExercises, includeRunning } = req
  if (!matchesSeedTableConfig(selectedTimeBox, exerciseCount, availableExercises, includeRunning)) {
    return null
  }
  const rng = req.rng ?? Math.random
  const seed = req.requestedSeed ?? SEED_TABLE_SEEDS[Math.floor(rng() * SEED_TABLE_SEEDS.length)]
  const workout = table[seed]
  return workout ? { seed, workout } : null
}
