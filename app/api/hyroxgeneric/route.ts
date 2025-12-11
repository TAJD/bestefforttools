import { NextResponse } from 'next/server'
import {
  generateHyroxGenericWorkout,
  WorkoutValidationError,
} from '@/lib/hyroxWorkoutGenerator'
import { HyroxExercise, TimeBox } from '@/types/hyrox'

interface GenericWorkoutRequest {
  selectedTimeBox?: TimeBox
  exerciseCount?: number
  availableExercises?: HyroxExercise[]
  includeRunning?: boolean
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
    if (validationError) {
      return NextResponse.json(
        { error: validationError, code: 'VALIDATION_ERROR' },
        { status: 400 }
      )
    }

    const workout = generateHyroxGenericWorkout(
      config.selectedTimeBox!,
      config.exerciseCount!,
      config.availableExercises!,
      config.includeRunning!
    )

    return NextResponse.json(workout)
  } catch (err) {
    // Handle validation errors from the generator
    if (err instanceof WorkoutValidationError) {
      console.error('Validation error in generic HYROX workout generation:', err.message)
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
    console.error('Unexpected error generating generic HYROX workout:', err)
    return NextResponse.json(
      { error: 'Failed to generate generic HYROX workout', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
