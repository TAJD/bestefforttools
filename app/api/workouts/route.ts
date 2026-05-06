import { NextResponse } from 'next/server'
import { workoutErrorResponse } from '@/lib/apiResponses'
import { WorkoutValidationError } from '@/lib/hyroxWorkoutGenerator'
import { generateWorkout } from '@/lib/workoutGenerator'
import { isValidSeed, makeSeed, rngFromSeed } from '@/lib/seededRng'
import { WorkoutGenConfig } from '@/types/workouts'

interface WorkoutRequestBody extends WorkoutGenConfig {
  seed?: string
  // lockedMovements is already on WorkoutGenConfig — re-stating here for
  // documentation; the request can carry a sparse array of pinned movements.
}

export async function POST(request: Request) {
  try {
    const body: WorkoutRequestBody = await request.json()

    if (!body.focus || !body.type || !body.availableEquipment) {
      throw new WorkoutValidationError(
        'Missing required fields: focus, type, and availableEquipment are required'
      )
    }
    if (body.type !== 'emom' && !body.targetTime) {
      throw new WorkoutValidationError(
        'Missing required field: targetTime is required for non-EMOM workouts'
      )
    }

    // If a valid seed comes in, regenerate from it; otherwise mint a fresh
    // one so every response is reproducible.
    const seed = isValidSeed(body.seed) ? body.seed : makeSeed()
    const { seed: _drop, ...config } = body
    void _drop
    const workout = generateWorkout({ ...config, rng: rngFromSeed(seed) })

    return NextResponse.json({ ...workout, seed })
  } catch (err) {
    return workoutErrorResponse(err, 'generate workout')
  }
}
