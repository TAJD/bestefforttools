import {
  HyroxExercise,
  HyroxWod215,
  HyroxWod215Round,
  HyroxWodAmrap,
  HyroxWodEmom,
  HyroxWodFormat,
  HyroxWodIntervals,
  HyroxWodPrescription,
  HyroxWodWorkout,
} from '@/types/hyrox'
import { fisherYatesShuffle } from './utils'
import { WorkoutValidationError } from './hyroxWorkoutGenerator'

export interface HyroxWodConfig {
  format: HyroxWodFormat
  exercises: HyroxExercise[]
  durationMinutes?: number
  intervalSeconds?: number
  workSeconds?: number
  restSeconds?: number
  totalRounds?: number
}

const DEFAULT_DURATION_MINUTES = 12
const DEFAULT_EMOM_INTERVAL = 60
const DEFAULT_INTERVAL_WORK = 40
const DEFAULT_INTERVAL_REST = 20
const DEFAULT_INTERVAL_ROUNDS = 8

// AMRAP / 21-15-9 prescriptions are otherwise deterministic from the station
// list, so regenerating felt static. Jitter the per-station multiplier from a
// small discrete set to keep round volume varied without drifting too far from
// the standard measure.
const VOLUME_JITTER_STEPS = [1, 1.5, 2] as const

function pickJitter(rng: () => number): number {
  return VOLUME_JITTER_STEPS[Math.floor(rng() * VOLUME_JITTER_STEPS.length)]
}

function snapToHalfMeasure(base: number, amount: number): number {
  const step = base / 2
  return Math.max(step, Math.round(amount / step) * step)
}

function roundBaseOf(exercise: HyroxExercise): number {
  return exercise.wodRoundBase ?? exercise.standardMeasure
}

function ensureExercises(exercises: HyroxExercise[], min: number, max: number): HyroxExercise[] {
  if (!exercises || exercises.length < min) {
    throw new WorkoutValidationError(`Need at least ${min} exercise${min === 1 ? '' : 's'}`)
  }
  if (exercises.length > max) {
    throw new WorkoutValidationError(`Maximum ${max} exercises allowed for this format`)
  }
  return exercises
}

function prescribeForRound(exercise: HyroxExercise, multiplier: number): HyroxWodPrescription {
  const base = roundBaseOf(exercise)
  const amount = snapToHalfMeasure(base, base * multiplier)
  return {
    name: exercise.name,
    amount: exercise.unit === 'rep' ? Math.round(amount) : amount,
    unit: exercise.unit,
  }
}

function prescribeForSeconds(exercise: HyroxExercise, seconds: number): HyroxWodPrescription {
  const raw = (seconds / exercise.timePerStandardMeasure) * exercise.standardMeasure
  const cap = exercise.upperLimit * exercise.standardMeasure
  return {
    name: exercise.name,
    amount: Math.min(snapToHalfMeasure(exercise.standardMeasure, raw), cap),
    unit: exercise.unit,
  }
}

function generateAmrap(
  exercises: HyroxExercise[],
  durationMinutes: number,
  rng: () => number
): HyroxWodAmrap {
  ensureExercises(exercises, 2, 4)
  if (durationMinutes <= 0 || durationMinutes > 60) {
    throw new WorkoutValidationError('durationMinutes must be between 1 and 60')
  }
  const ordered = fisherYatesShuffle(exercises, rng)
  const prescriptions = ordered.map((ex) => prescribeForRound(ex, pickJitter(rng)))
  return { format: 'amrap', durationMinutes, prescriptions }
}

function generateEmom(
  exercises: HyroxExercise[],
  durationMinutes: number,
  intervalSeconds: number,
  rng: () => number
): HyroxWodEmom {
  ensureExercises(exercises, 2, 4)
  if (durationMinutes <= 0 || durationMinutes > 60) {
    throw new WorkoutValidationError('durationMinutes must be between 1 and 60')
  }
  if (intervalSeconds < 30 || intervalSeconds > 300) {
    throw new WorkoutValidationError('intervalSeconds must be between 30 and 300')
  }
  // Each minute the athlete should finish in ~70% of the interval to allow rest.
  const workWindow = Math.round(intervalSeconds * 0.7)
  const ordered = fisherYatesShuffle(exercises, rng)
  const rotation = ordered.map((ex) => prescribeForSeconds(ex, workWindow))
  return {
    format: 'emom',
    totalMinutes: durationMinutes,
    intervalSeconds,
    rotation,
  }
}

function generate21_15_9(exercises: HyroxExercise[], rng: () => number): HyroxWod215 {
  ensureExercises(exercises, 2, 3)
  const ordered = fisherYatesShuffle(exercises, rng)
  // Jitter once per station so descending volume across 21/15/9 is preserved.
  const stationJitter = ordered.map(() => pickJitter(rng))
  const repBuckets = [21, 15, 9]
  const rounds: HyroxWod215Round[] = repBuckets.map((reps) => ({
    reps,
    prescriptions: ordered.map((ex, i) => ({
      name: ex.name,
      amount:
        ex.unit === 'rep'
          ? reps
          : snapToHalfMeasure(roundBaseOf(ex), (reps * roundBaseOf(ex) * stationJitter[i]) / 10),
      unit: ex.unit,
    })),
  }))
  return { format: '21-15-9', rounds }
}

function generateIntervals(
  exercises: HyroxExercise[],
  workSeconds: number,
  restSeconds: number,
  totalRounds: number,
  rng: () => number
): HyroxWodIntervals {
  ensureExercises(exercises, 2, 4)
  if (workSeconds < 15 || workSeconds > 300) {
    throw new WorkoutValidationError('workSeconds must be between 15 and 300')
  }
  if (restSeconds < 0 || restSeconds > 300) {
    throw new WorkoutValidationError('restSeconds must be between 0 and 300')
  }
  if (totalRounds < 1 || totalRounds > 30) {
    throw new WorkoutValidationError('totalRounds must be between 1 and 30')
  }
  const ordered = fisherYatesShuffle(exercises, rng)
  const rotation = ordered.map((ex) => prescribeForSeconds(ex, workSeconds))
  return {
    format: 'intervals',
    workSeconds,
    restSeconds,
    totalRounds,
    rotation,
  }
}

export function generateHyroxWod(
  config: HyroxWodConfig,
  rng: () => number = Math.random
): HyroxWodWorkout {
  if (!config) throw new WorkoutValidationError('config is required')
  if (!config.format) throw new WorkoutValidationError('format is required')
  if (!config.exercises) throw new WorkoutValidationError('exercises is required')

  switch (config.format) {
    case 'amrap':
      return generateAmrap(
        config.exercises,
        config.durationMinutes ?? DEFAULT_DURATION_MINUTES,
        rng
      )
    case 'emom':
      return generateEmom(
        config.exercises,
        config.durationMinutes ?? DEFAULT_DURATION_MINUTES,
        config.intervalSeconds ?? DEFAULT_EMOM_INTERVAL,
        rng
      )
    case '21-15-9':
      return generate21_15_9(config.exercises, rng)
    case 'intervals':
      return generateIntervals(
        config.exercises,
        config.workSeconds ?? DEFAULT_INTERVAL_WORK,
        config.restSeconds ?? DEFAULT_INTERVAL_REST,
        config.totalRounds ?? DEFAULT_INTERVAL_ROUNDS,
        rng
      )
    default: {
      const _exhaustive: never = config.format
      throw new WorkoutValidationError(`Unknown format: ${_exhaustive}`)
    }
  }
}

/** Bump whenever prescription rules change — snapshots record the version that produced them. */
export const HYROX_WOD_GENERATOR_VERSION = '4'

export const HYROX_WOD_DEFAULTS = {
  durationMinutes: DEFAULT_DURATION_MINUTES,
  intervalSeconds: DEFAULT_EMOM_INTERVAL,
  workSeconds: DEFAULT_INTERVAL_WORK,
  restSeconds: DEFAULT_INTERVAL_REST,
  totalRounds: DEFAULT_INTERVAL_ROUNDS,
}
