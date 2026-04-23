import { NextResponse } from 'next/server'
import { generateWorkout } from '@/lib/workoutGenerator'
import { WorkoutGenConfig } from '@/types/workouts'

export async function POST(request: Request) {
  try {
    const config: WorkoutGenConfig = await request.json()

    if (!config.focus || !config.type || !config.availableEquipment) {
      throw new Error('Missing required fields')
    }
    if (config.type !== 'emom' && !config.targetTime) {
      throw new Error('Missing required fields')
    }

    const workout = generateWorkout(config)
    return NextResponse.json(workout)
  } catch (err) {
    console.error('Error generating workout:', err)
    return NextResponse.json({ error: 'Failed to generate workout' }, { status: 500 })
  }
}
