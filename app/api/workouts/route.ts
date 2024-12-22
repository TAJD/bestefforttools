import { NextResponse } from 'next/server'
import { generateWorkout } from '@/lib/workoutGenerator'
import { WorkoutGenConfig } from '@/lib/workoutConstants'

export async function POST(request: Request) {
  try {
    const config: WorkoutGenConfig = await request.json()
    const workout = generateWorkout(config)
    return NextResponse.json(workout)
  } catch (err) {
    console.error('Error generating workout:', err)
    return NextResponse.json({ error: 'Failed to generate workout' }, { status: 500 })
  }
}
