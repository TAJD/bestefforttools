import { NextResponse } from 'next/server'
import { generateHyroxTransitionWorkout } from '@/lib/hyroxWorkoutGenerator'
import { validationErrorResponse, workoutErrorResponse } from '@/lib/apiResponses'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import { HyroxExercise, TimeBox } from '@/types/hyrox'

interface TransitionWorkoutRequest {
  selectedTimeBox?: TimeBox
  selectedExercise?: HyroxExercise
  percentageRaceDistance?: number
  includeRunning?: boolean
  strictTransitions?: boolean
  seed?: string
}

function validateRequest(config: TransitionWorkoutRequest): string | null {
  if (!config.selectedTimeBox) {
    return 'selectedTimeBox is required'
  }
  if (!config.selectedExercise) {
    return 'selectedExercise is required'
  }
  if (config.percentageRaceDistance == null) {
    return 'percentageRaceDistance is required'
  }
  if (typeof config.percentageRaceDistance !== 'number' || isNaN(config.percentageRaceDistance)) {
    return 'percentageRaceDistance must be a valid number'
  }
  if (config.includeRunning == null) {
    return 'includeRunning is required'
  }
  if (config.strictTransitions == null) {
    return 'strictTransitions is required'
  }
  return null
}

export async function POST(request: Request) {
  try {
    const config: TransitionWorkoutRequest = await request.json()

    const validationError = validateRequest(config)
    if (validationError) return validationErrorResponse(validationError)

    const seed = isValidSeed(config.seed) ? config.seed : makeSeed()
    const workout = generateHyroxTransitionWorkout({
      selectedTimeBox: config.selectedTimeBox!,
      selectedHyroxExercise: config.selectedExercise!,
      percentageRaceDistance: config.percentageRaceDistance!,
      running: config.includeRunning!,
      strictTransitions: config.strictTransitions!,
      rng: rngFromSeed(seed),
    })

    return NextResponse.json({ ...workout, seed })
  } catch (err) {
    return workoutErrorResponse(err, 'generate Hyrox workout')
  }
}
