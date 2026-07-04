import { NextResponse } from 'next/server'
import { generateHyroxGenericWorkout } from '@/lib/hyroxWorkoutGenerator'
import { validationErrorResponse, workoutErrorResponse } from '@/lib/apiResponses'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import { lookupSeedTable } from '@/lib/hyroxSeedTable'
import { HYROX_SEED_TABLE } from '@/lib/hyroxSeedTable.generated'
import { HyroxExercise, TimeBox } from '@/types/hyrox'

interface GenericWorkoutRequest {
  selectedTimeBox?: TimeBox
  exerciseCount?: number
  availableExercises?: HyroxExercise[]
  includeRunning?: boolean
  seed?: string
}

// Generation is a pure function of (seed, timeBox, exerciseCount, exercises, includeRunning),
// so caching by that tuple is safe — a hit is byte-identical to a fresh generation.
const CACHE_LIMIT = 100
const workoutCache = new Map<
  string,
  ReturnType<typeof generateHyroxGenericWorkout> & { seed: string }
>()

function cacheKey(
  seed: string,
  selectedTimeBox: TimeBox,
  exerciseCount: number,
  availableExercises: HyroxExercise[],
  includeRunning: boolean
): string {
  const sortedExercises = [...availableExercises].sort((a, b) => a.id - b.id)
  return JSON.stringify([seed, selectedTimeBox, exerciseCount, sortedExercises, includeRunning])
}

function getOrGenerateWorkout(config: GenericWorkoutRequest, seed: string) {
  const key = cacheKey(
    seed,
    config.selectedTimeBox!,
    config.exerciseCount!,
    config.availableExercises!,
    config.includeRunning!
  )

  const cached = workoutCache.get(key)
  if (cached) {
    workoutCache.delete(key)
    workoutCache.set(key, cached)
    return cached
  }

  const workout = generateHyroxGenericWorkout(
    config.selectedTimeBox!,
    config.exerciseCount!,
    config.availableExercises!,
    config.includeRunning!,
    rngFromSeed(seed)
  )

  const payload = { ...workout, seed }
  workoutCache.set(key, payload)
  if (workoutCache.size > CACHE_LIMIT) {
    const oldestKey = workoutCache.keys().next().value
    if (oldestKey !== undefined) workoutCache.delete(oldestKey)
  }

  return payload
}

function validateRequest(config: GenericWorkoutRequest): string | null {
  if (!config.selectedTimeBox) {
    return 'selectedTimeBox is required'
  }
  if (config.exerciseCount == null) {
    return 'exerciseCount is required'
  }
  if (typeof config.exerciseCount !== 'number' || isNaN(config.exerciseCount)) {
    return 'exerciseCount must be a valid number'
  }
  if (config.exerciseCount <= 0) {
    return 'exerciseCount must be greater than 0'
  }
  if (!config.availableExercises) {
    return 'availableExercises is required'
  }
  if (!Array.isArray(config.availableExercises)) {
    return 'availableExercises must be an array'
  }
  if (config.availableExercises.length === 0) {
    return 'availableExercises must contain at least one exercise'
  }
  if (config.includeRunning == null) {
    return 'includeRunning is required'
  }
  return null
}

export async function POST(request: Request) {
  try {
    const config: GenericWorkoutRequest = await request.json()

    const validationError = validateRequest(config)
    if (validationError) return validationErrorResponse(validationError)

    // Cold-start fast path: for the default modal config, skip the GA solve
    // entirely using a build-time precomputed result. Only applies when no
    // seed was requested (fresh visitor) or the requested seed happens to be
    // one we precomputed — any other explicit seed still needs a live solve
    // so share links reproduce their exact requested seed.
    const seedTableHit = lookupSeedTable({
      table: HYROX_SEED_TABLE,
      selectedTimeBox: config.selectedTimeBox!,
      exerciseCount: config.exerciseCount!,
      availableExercises: config.availableExercises!,
      includeRunning: config.includeRunning!,
      requestedSeed: isValidSeed(config.seed) ? config.seed : undefined,
    })
    if (seedTableHit) {
      return NextResponse.json({ ...seedTableHit.workout, seed: seedTableHit.seed })
    }

    const seed = isValidSeed(config.seed) ? config.seed : makeSeed()
    return NextResponse.json(getOrGenerateWorkout(config, seed))
  } catch (err) {
    return workoutErrorResponse(err, 'generate generic HYROX workout')
  }
}
