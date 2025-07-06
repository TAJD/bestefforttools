import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'
import { generateHyroxGenericWorkout } from '@/lib/hyroxWorkoutGenerator'
import { MOCK_HYROX_EXERCISES, MOCK_TIME_BOXES } from '../../../tests/mocks/exerciseData'

// Mock the workout generator
vi.mock('@/lib/hyroxWorkoutGenerator', () => ({
  generateHyroxGenericWorkout: vi.fn(),
}))

describe('Generic HYROX Workout API Route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should generate a generic workout successfully', async () => {
    const mockWorkout = {
      exercises: [
        {
          name: 'SkiErg',
          amountPerRound: 100,
          unit: 'distance',
        },
        {
          name: 'Sled Push',
          amountPerRound: 50,
          unit: 'distance',
        },
        {
          name: 'Wall Balls',
          amountPerRound: 20,
          unit: 'rep',
        },
      ],
      rounds: 4,
      totalTimeRound: 25,
    }

    vi.mocked(generateHyroxGenericWorkout).mockReturnValue(mockWorkout)

    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        exerciseCount: 3,
        availableExercises: MOCK_HYROX_EXERCISES.slice(0, 5),
        selectedRestPeriod: 60,
        includeRunning: false,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual(mockWorkout)
    expect(generateHyroxGenericWorkout).toHaveBeenCalledTimes(1)
    expect(generateHyroxGenericWorkout).toHaveBeenCalledWith(
      MOCK_TIME_BOXES[0],
      3,
      MOCK_HYROX_EXERCISES.slice(0, 5),
      60,
      false
    )
  })

  it('should handle missing exercise count', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        availableExercises: MOCK_HYROX_EXERCISES.slice(0, 3),
        selectedRestPeriod: 60,
        includeRunning: false,
        // exerciseCount missing
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Failed to generate generic HYROX workout' })

    consoleSpy.mockRestore()
  })

  it('should handle empty available exercises', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        exerciseCount: 3,
        availableExercises: [], // Empty array
        selectedRestPeriod: 60,
        includeRunning: false,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Failed to generate generic HYROX workout' })

    consoleSpy.mockRestore()
  })

  it('should handle invalid JSON payload', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: 'invalid json',
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Failed to generate generic HYROX workout' })

    consoleSpy.mockRestore()
  })

  it('should handle generator errors', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    vi.mocked(generateHyroxGenericWorkout).mockImplementation(() => {
      throw new Error('Generator error')
    })

    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        exerciseCount: 3,
        availableExercises: MOCK_HYROX_EXERCISES.slice(0, 5),
        selectedRestPeriod: 60,
        includeRunning: false,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Failed to generate generic HYROX workout' })

    consoleSpy.mockRestore()
  })

  it('should validate required fields comprehensively', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

    const baseConfig = {
      selectedTimeBox: MOCK_TIME_BOXES[0],
      exerciseCount: 3,
      availableExercises: MOCK_HYROX_EXERCISES.slice(0, 3),
      selectedRestPeriod: 60,
      includeRunning: false,
    }

    // Test missing each required field
    const fieldsToTest = [
      'selectedTimeBox',
      'exerciseCount',
      'availableExercises',
      'selectedRestPeriod',
      'includeRunning',
    ]

    for (const field of fieldsToTest) {
      const config = { ...baseConfig }
      delete config[field as keyof typeof config]

      const request = new Request('http://localhost:3000/api/hyroxgeneric', {
        method: 'POST',
        body: JSON.stringify(config),
      })

      const response = await POST(request)
      const data = await response.json()

      expect(response.status).toBe(500)
      expect(data).toEqual({ error: 'Failed to generate generic HYROX workout' })
    }

    consoleSpy.mockRestore()
  })
})
