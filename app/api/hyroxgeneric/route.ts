import { NextResponse } from 'next/server'
import { generateHyroxGenericWorkout } from '@/lib/hyroxWorkoutGenerator'
import { HyroxExercise, TimeBox } from '@/types/hyrox'

export async function POST(request: Request) {
  try {
    const config = await request.json()

    if (
      !config.selectedTimeBox ||
      config.exerciseCount == null ||
      !config.availableExercises ||
      !Array.isArray(config.availableExercises) ||
      config.availableExercises.length === 0 ||
      config.selectedRestPeriod == null ||
      config.includeRunning == null
    ) {
      throw new Error('Missing required fields')
    }

    const workout = generateHyroxGenericWorkout(
      config.selectedTimeBox as TimeBox,
      config.exerciseCount,
      config.availableExercises as HyroxExercise[],
      config.selectedRestPeriod,
      config.includeRunning
    )

    return NextResponse.json(workout)
  } catch (err) {
    console.error('Error generating generic HYROX workout:', err)
    return NextResponse.json({ error: 'Failed to generate generic HYROX workout' }, { status: 500 })
  }
}
