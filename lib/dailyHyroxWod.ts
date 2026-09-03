import { HYROX_EXERCISES } from './hyroxExerciseData'
import { generateHyroxWod, HYROX_WOD_DEFAULTS } from './hyroxWodGenerator'
import type { HyroxWodSetup } from './hyroxWodSetupLink'
import { deriveSeed, rngFromSeed } from './seededRng'
import { fisherYatesShuffle } from './utils'
import type { HyroxWodFormat, HyroxWodWorkout } from '@/types/hyrox'

export interface DailyHyroxWod {
  /** UTC calendar day this WOD belongs to, as YYYY-MM-DD. */
  dateKey: string
  seed: string
  setup: HyroxWodSetup
  workout: HyroxWodWorkout
}

const FORMATS: HyroxWodFormat[] = ['amrap', 'emom', '21-15-9', 'intervals']
const STATION_MAX: Record<HyroxWodFormat, number> = {
  amrap: 4,
  emom: 4,
  '21-15-9': 3,
  intervals: 4,
}

/** Today's date as a UTC YYYY-MM-DD key, so every visitor shares one WOD. */
export function todayDateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10)
}

function pickSetup(dateKey: string, seed: string): HyroxWodSetup {
  const rng = rngFromSeed(`daily-setup-${dateKey}`)
  const format = FORMATS[Math.floor(rng() * FORMATS.length)]
  const count = 2 + Math.floor(rng() * (STATION_MAX[format] - 1))
  const exerciseIds = fisherYatesShuffle(HYROX_EXERCISES, rng)
    .slice(0, count)
    .map((ex) => ex.id)
  return { format, exerciseIds, ...HYROX_WOD_DEFAULTS, seed }
}

/**
 * The shared workout of the day. Deterministic: same dateKey => same setup,
 * seed, and workout. The setup + seed encode to a permalink that the WOD
 * modal replays to exactly this workout via the API's rngFromSeed(seed) path.
 */
export function getDailyHyroxWod(dateKey: string = todayDateKey()): DailyHyroxWod {
  const seed = deriveSeed(`daily-wod-${dateKey}`)
  const setup = pickSetup(dateKey, seed)
  const exercises = HYROX_EXERCISES.filter((ex) => setup.exerciseIds.includes(ex.id))
  const workout = generateHyroxWod({ ...setup, exercises }, rngFromSeed(seed))
  return { dateKey, seed, setup, workout }
}
