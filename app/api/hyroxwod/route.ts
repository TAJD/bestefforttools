import { NextResponse } from 'next/server'
import { generateHyroxWod, type HyroxWodConfig } from '@/lib/hyroxWodGenerator'
import { validationErrorResponse, workoutErrorResponse } from '@/lib/apiResponses'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import { HYROX_EXERCISES } from '@/lib/hyroxExerciseData'
import type { HyroxExercise, HyroxWodFormat } from '@/types/hyrox'

const VALID_FORMATS: HyroxWodFormat[] = ['amrap', 'emom', '21-15-9', 'intervals']

interface WodRequestBody extends Partial<Omit<HyroxWodConfig, 'exercises'>> {
  exercises?: Array<Pick<HyroxExercise, 'id'>>
  seed?: string
}

function validateRequest(config: WodRequestBody): string | null {
  if (!config.format) return 'format is required'
  if (!VALID_FORMATS.includes(config.format)) {
    return `format must be one of ${VALID_FORMATS.join(', ')}`
  }
  if (!config.exercises) return 'exercises is required'
  if (!Array.isArray(config.exercises)) return 'exercises must be an array'
  if (config.exercises.length === 0) return 'exercises must contain at least one exercise'
  return null
}

function resolveExercises(requested: Array<Pick<HyroxExercise, 'id'>>): HyroxExercise[] | null {
  const ids = Array.from(new Set(requested.map((ex) => ex?.id)))
  const resolved = ids.map((id) => HYROX_EXERCISES.find((ex) => ex.id === id))
  return resolved.every((ex): ex is HyroxExercise => ex != null) ? resolved : null
}

export async function POST(request: Request) {
  try {
    const body: WodRequestBody = await request.json()

    const validationError = validateRequest(body)
    if (validationError) return validationErrorResponse(validationError)

    const exercises = resolveExercises(body.exercises!)
    if (!exercises) return validationErrorResponse('exercises must reference known HYROX stations')

    const seed = isValidSeed(body.seed) ? body.seed : makeSeed()
    const { seed: _drop, exercises: _requested, ...config } = body
    void _drop
    void _requested
    const workout = generateHyroxWod(
      { ...config, format: body.format!, exercises },
      rngFromSeed(seed)
    )
    return NextResponse.json({ ...workout, seed })
  } catch (err) {
    return workoutErrorResponse(err, 'generate HYROX WOD')
  }
}
