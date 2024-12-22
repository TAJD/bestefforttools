import { NextResponse } from 'next/server'
import { generateWorkout } from '@/lib/workoutGenerator'
import { WorkoutGenConfig } from '@/lib/workoutConstants'

export async function POST(request: Request) {
  try {
    const config: WorkoutGenConfig = await request.json()
    
    // Validate required fields
    if (!config.focus || !config.type || !config.targetTime || !config.availableEquipment) {
      throw new Error('Missing required fields')
    }

    const workout = generateWorkout(config)
    return NextResponse.json(workout)
  } catch (err) {
    console.error('Error generating workout:', err)
    return NextResponse.json(
      { error: 'Failed to generate workout' },
      { status: 500 }
    )
  }
}
