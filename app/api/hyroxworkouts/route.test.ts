import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'
import { generateHyroxTransitionWorkout } from '@/lib/hyroxWorkoutGenerator'
import { MOCK_HYROX_EXERCISES, MOCK_TIME_BOXES } from '../../../tests/mocks/exerciseData'

// Mock the workout generator
vi.mock('@/lib/hyroxWorkoutGenerator', () => ({
  generateHyroxTransitionWorkout: vi.fn(),
  WorkoutValidationError: class WorkoutValidationError extends Error {
    constructor(message: string) {
      super(message)
      this.name = 'WorkoutValidationError'
    }
  },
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
      restPeriodSeconds: 60,
      totalTimeWithRest: 33,
    }

    vi.mocked(generateHyroxTransitionWorkout).mockReturnValue(mockWorkout)

    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        selectedExercise: MOCK_HYROX_EXERCISES[0],
        percentageRaceDistance: 0.5,
        includeRunning: false,
        strictTransitions: true,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toMatchObject(mockWorkout)
    expect(data.seed).toMatch(/^[a-z0-9]{6}$/)
    expect(generateHyroxTransitionWorkout).toHaveBeenCalledTimes(1)
  })

  it('honors a provided seed and round-trips it', async () => {
    const mockWorkout = {
      exercises: [{ name: 'Sled Push', amountPerRound: 50, unit: 'distance' }],
      rounds: 3,
      totalTimeRound: 30,
      restPeriodSeconds: 60,
      totalTimeWithRest: 33,
    }
    vi.mocked(generateHyroxTransitionWorkout).mockReturnValue(mockWorkout)

    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        selectedExercise: MOCK_HYROX_EXERCISES[0],
        percentageRaceDistance: 0.5,
        includeRunning: false,
        strictTransitions: true,
        seed: 'abc123',
      }),
    })

    const response = await POST(request)
    const data = await response.json()
    expect(data.seed).toBe('abc123')
  })

  it('should handle invalid JSON payload', async () => {
    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: 'invalid json',
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Invalid JSON in request body')
    expect(data.code).toBe('PARSE_ERROR')
  })

  it('should handle generator errors', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    vi.mocked(generateHyroxTransitionWorkout).mockImplementation(() => {
      throw new Error('Generator error')
    })

    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        selectedExercise: MOCK_HYROX_EXERCISES[0],
        percentageRaceDistance: 0.5,
        includeRunning: false,
        strictTransitions: true,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Failed to generate Hyrox workout')
    expect(data.code).toBe('INTERNAL_ERROR')

    consoleSpy.mockRestore()
  })

  it('should return 400 for missing required fields', async () => {
    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: JSON.stringify({
        // Missing required fields
        selectedTimeBox: MOCK_TIME_BOXES[0],
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.code).toBe('VALIDATION_ERROR')
    expect(data.error).toBe('selectedExercise is required')
  })

  it('should validate each required field individually', async () => {
    const baseConfig = {
      selectedTimeBox: MOCK_TIME_BOXES[0],
      selectedExercise: MOCK_HYROX_EXERCISES[0],
      percentageRaceDistance: 0.5,
      includeRunning: false,
      strictTransitions: true,
    }

    const fieldsToTest = [
      { field: 'selectedTimeBox', error: 'selectedTimeBox is required' },
      { field: 'selectedExercise', error: 'selectedExercise is required' },
      { field: 'percentageRaceDistance', error: 'percentageRaceDistance is required' },
      { field: 'includeRunning', error: 'includeRunning is required' },
      { field: 'strictTransitions', error: 'strictTransitions is required' },
    ]

    for (const { field, error } of fieldsToTest) {
      const config = { ...baseConfig }
      delete config[field as keyof typeof config]

      const request = new Request('http://localhost:3000/api/hyroxworkouts', {
        method: 'POST',
        body: JSON.stringify(config),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(400)
      expect(data.error).toBe(error)
      expect(data.code).toBe('VALIDATION_ERROR')
    }
  })

  it('should validate percentageRaceDistance is a number', async () => {
    const request = new Request('http://localhost:3000/api/hyroxworkouts', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        selectedExercise: MOCK_HYROX_EXERCISES[0],
        percentageRaceDistance: 'not a number',
        includeRunning: false,
        strictTransitions: true,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('percentageRaceDistance must be a valid number')
    expect(data.code).toBe('VALIDATION_ERROR')
  })
})
