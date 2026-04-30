import { NextResponse } from 'next/server'
import { generateHyroxWod, type HyroxWodConfig } from '@/lib/hyroxWodGenerator'
import { WorkoutValidationError } from '@/lib/hyroxWorkoutGenerator'
import type { HyroxWodFormat } from '@/types/hyrox'

const VALID_FORMATS: HyroxWodFormat[] = ['amrap', 'emom', '21-15-9', 'intervals']

function validateRequest(config: Partial<HyroxWodConfig>): string | null {
  if (!config.format) return 'format is required'
  if (!VALID_FORMATS.includes(config.format)) {
    return `format must be one of ${VALID_FORMATS.join(', ')}`
  }
  if (!config.exercises) return 'exercises is required'
  if (!Array.isArray(config.exercises)) return 'exercises must be an array'
  if (config.exercises.length === 0) return 'exercises must contain at least one exercise'
  return null
}

export async function POST(request: Request) {
  try {
    const config: Partial<HyroxWodConfig> = await request.json()

    const validationError = validateRequest(config)
    if (validationError) {
      return NextResponse.json(
        { error: validationError, code: 'VALIDATION_ERROR' },
        { status: 400 }
      )
    }

    const workout = generateHyroxWod(config as HyroxWodConfig)
    return NextResponse.json(workout)
  } catch (err) {
    if (err instanceof WorkoutValidationError) {
      return NextResponse.json({ error: err.message, code: 'VALIDATION_ERROR' }, { status: 400 })
    }
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body', code: 'PARSE_ERROR' },
        { status: 400 }
      )
    }
    console.error('Unexpected error generating HYROX WOD:', err)
    return NextResponse.json(
      { error: 'Failed to generate HYROX WOD', code: 'INTERNAL_ERROR' },
      { status: 500 }
    )
  }
}
