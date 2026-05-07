import { NextResponse } from 'next/server'
import { generateHyroxGenericWorkout } from '@/lib/hyroxWorkoutGenerator'
import { validationErrorResponse, workoutErrorResponse } from '@/lib/apiResponses'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import { HyroxExercise, TimeBox } from '@/types/hyrox'

interface GenericWorkoutRequest {
  selectedTimeBox?: TimeBox
  exerciseCount?: number
  availableExercises?: HyroxExercise[]
  includeRunning?: boolean
  seed?: string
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

    const seed = isValidSeed(config.seed) ? config.seed : makeSeed()
    const workout = generateHyroxGenericWorkout(
      config.selectedTimeBox!,
      config.exerciseCount!,
      config.availableExercises!,
      config.includeRunning!,
      rngFromSeed(seed)
    )

    return NextResponse.json({ ...workout, seed })
  } catch (err) {
    return workoutErrorResponse(err, 'generate generic HYROX workout')
  }
}
