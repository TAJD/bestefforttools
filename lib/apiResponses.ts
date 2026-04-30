import { NextResponse } from 'next/server'
import { WorkoutValidationError } from './hyroxWorkoutGenerator'

export const ERROR_CODES = {
  VALIDATION: 'VALIDATION_ERROR',
  PARSE: 'PARSE_ERROR',
  INTERNAL: 'INTERNAL_ERROR',
} as const

export function validationErrorResponse(message: string) {
  return NextResponse.json({ error: message, code: ERROR_CODES.VALIDATION }, { status: 400 })
}

export function parseErrorResponse() {
  return NextResponse.json(
    { error: 'Invalid JSON in request body', code: ERROR_CODES.PARSE },
    { status: 400 }
  )
}

export function internalErrorResponse(message: string) {
  return NextResponse.json({ error: message, code: ERROR_CODES.INTERNAL }, { status: 500 })
}

/**
 * Map a thrown error to a JSON response. Handles the standard trio:
 * `WorkoutValidationError` -> 400 VALIDATION, `SyntaxError` -> 400 PARSE,
 * everything else -> 500 INTERNAL with the supplied label.
 *
 * `label` is used only for the 500-fallback message and the console.error
 * that accompanies an unexpected failure.
 */
export function workoutErrorResponse(err: unknown, label: string): NextResponse {
  if (err instanceof WorkoutValidationError) {
    return validationErrorResponse(err.message)
  }
  if (err instanceof SyntaxError) {
    return parseErrorResponse()
  }
  console.error(`Unexpected error in ${label}:`, err)
  return internalErrorResponse(`Failed to ${label}`)
}
