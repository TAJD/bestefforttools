import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'
import { generateHyroxTransitionWorkout } from '@/lib/hyroxWorkoutGenerator'
import { MOCK_HYROX_EXERCISES, MOCK_TIME_BOXES } from '../../../tests/mocks/exerciseData'

// Mock the workout generator
vi.mock('@/lib/hyroxWorkoutGenerator', () => ({
  generateHyroxTransitionWorkout: vi.fn(),
}))

// Mock the exercise data
vi.mock('@/lib/exerciseData', () => ({
  HYROX_EXERCISES: MOCK_HYROX_EXERCISES,
  TIME_BOXES: MOCK_TIME_BOXES,
}))

describe('Hyrox Workout API Route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should generate a workout successfully', async () => {
    const mockWorkout = {
      exercises: [
        {
          name: 'Sled Push',
          amountPerRound: 50,
          unit: 'distance',
        },
      ],
      rounds: 3,
      totalTimeRound: 30,
    }

    vi.mocked(generateHyroxTransitionWorkout).mockReturnValue(mockWorkout)

    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        selectedExercise: MOCK_HYROX_EXERCISES[0],
        percentageRaceDistance: 0.5,
        selectedRestPeriod: 60,
        includeRunning: false,
        strictTransitions: true,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual(mockWorkout)
    expect(generateHyroxTransitionWorkout).toHaveBeenCalledTimes(1)
  })

  it('should handle invalid JSON payload', async () => {
    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: 'invalid json',
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Failed to generate Hyrox workout' })
  })

  it('should handle generator errors', async () => {
    vi.mocked(generateHyroxTransitionWorkout).mockImplementation(() => {
      throw new Error('Generator error')
    })

    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        selectedExercise: MOCK_HYROX_EXERCISES[0],
        percentageRaceDistance: 0.5,
        selectedRestPeriod: 60,
        includeRunning: false,
        strictTransitions: true,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Failed to generate Hyrox workout' })
  })

  it('should validate required fields', async () => {
    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: JSON.stringify({
        // Missing required fields
        selectedTimeBox: MOCK_TIME_BOXES[0],
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Failed to generate Hyrox workout' })
  })
})
