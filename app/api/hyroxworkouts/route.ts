import { NextResponse } from 'next/server'
import { generateHyroxTransitionWorkout } from '@/lib/hyroxWorkoutGenerator'
import { HyroxExercise, TimeBox } from '@/types/hyrox'

export async function POST(request: Request) {
  try {
    const config = await request.json()

    if (
      !config.selectedTimeBox ||
      !config.selectedExercise ||
      config.percentageRaceDistance == null ||
      !config.selectedRestPeriod == null ||
      config.includeRunning == null ||
      config.strictTransitions == null
    ) {
      throw new Error('Missing required fields')
    }

    const workout = generateHyroxTransitionWorkout(
      config.selectedTimeBox as TimeBox,
      config.selectedExercise as HyroxExercise,
      config.percentageRaceDistance,
      config.selectedRestPeriod,
      config.includeRunning,
      config.strictTransitions
    )

    return NextResponse.json(workout)
  } catch (err) {
    console.error('Error generating Hyrox workout:', err)
    return NextResponse.json({ error: 'Failed to generate Hyrox workout' }, { status: 500 })
  }
}
