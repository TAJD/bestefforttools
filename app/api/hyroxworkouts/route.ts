import { NextResponse } from 'next/server'
import {
  generateHyroxTransitionWorkout,
  WorkoutValidationError,
} from '@/lib/hyroxWorkoutGenerator'
import { HyroxExercise, TimeBox } from '@/types/hyrox'

interface TransitionWorkoutRequest {
  selectedTimeBox?: TimeBox
  selectedExercise?: HyroxExercise
  percentageRaceDistance?: number
  includeRunning?: boolean
  strictTransitions?: boolean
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
    if (validationError) {
      return NextResponse.json(
        { error: validationError, code: 'VALIDATION_ERROR' },
        { status: 400 }
      )
    }

    const workout = generateHyroxTransitionWorkout(
      config.selectedTimeBox!,
      config.selectedExercise!,
      config.percentageRaceDistance!,
      config.includeRunning!,
      config.strictTransitions!
    )

    return NextResponse.json(workout)
  } catch (err) {
    // Handle validation errors from the generator
    if (err instanceof WorkoutValidationError) {
      console.error('Validation error in Hyrox workout generation:', err.message)
      return NextResponse.json(
        { error: err.message, code: 'VALIDATION_ERROR' },
        { status: 400 }
      )
    }

    // Handle JSON parsing errors
    if (err instanceof SyntaxError) {
      console.error('Invalid JSON in request:', err.message)
      return NextResponse.json(
        { error: 'Invalid JSON in request body', code: 'PARSE_ERROR' },
        { status: 400 }
      )
    }

    // Handle unexpected errors
    console.error('Unexpected error generating Hyrox workout:', err)
    return NextResponse.json(
      { error: 'Failed to generate Hyrox workout', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
