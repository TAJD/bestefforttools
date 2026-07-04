import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'
import { generateHyroxGenericWorkout } from '@/lib/hyroxWorkoutGenerator'
import { SEED_TABLE_CONFIG, SEED_TABLE_SEEDS } from '@/lib/hyroxSeedTable'
import { HYROX_SEED_TABLE } from '@/lib/hyroxSeedTable.generated'
import { MOCK_HYROX_EXERCISES, MOCK_TIME_BOXES } from '../../../tests/mocks/exerciseData'

// Mock the workout generator
vi.mock('@/lib/hyroxWorkoutGenerator', () => ({
  generateHyroxGenericWorkout: vi.fn(),
  WorkoutValidationError: class WorkoutValidationError extends Error {
    constructor(message: string) {
      super(message)
      this.name = 'WorkoutValidationError'
    }
  },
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
      restPeriodSeconds: 60,
      totalTimeWithRest: 29,
    }

    vi.mocked(generateHyroxGenericWorkout).mockReturnValue(mockWorkout)

    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        exerciseCount: 3,
        availableExercises: MOCK_HYROX_EXERCISES.slice(0, 5),
        includeRunning: false,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toMatchObject(mockWorkout)
    expect(data.seed).toMatch(/^[a-z0-9]{6}$/)
    expect(generateHyroxGenericWorkout).toHaveBeenCalledTimes(1)
    // 5th positional arg is the rng (seeded) — assert call shape ignoring it.
    const call = vi.mocked(generateHyroxGenericWorkout).mock.calls[0]
    expect(call[0]).toEqual(MOCK_TIME_BOXES[0])
    expect(call[1]).toBe(3)
    expect(call[2]).toEqual(MOCK_HYROX_EXERCISES.slice(0, 5))
    expect(call[3]).toBe(false)
    expect(typeof call[4]).toBe('function')
  })

  it('should return 400 for missing exercise count', async () => {
    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        availableExercises: MOCK_HYROX_EXERCISES.slice(0, 3),
        includeRunning: false,
        // exerciseCount missing
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('exerciseCount is required')
    expect(data.code).toBe('VALIDATION_ERROR')
  })

  it('should return 400 for empty available exercises', async () => {
    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        exerciseCount: 3,
        availableExercises: [], // Empty array
        includeRunning: false,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('availableExercises must contain at least one exercise')
    expect(data.code).toBe('VALIDATION_ERROR')
  })

  it('should return 400 for invalid JSON payload', async () => {
    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: 'invalid json',
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('Invalid JSON in request body')
    expect(data.code).toBe('PARSE_ERROR')
  })

  it('should return 500 for generator errors', async () => {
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
        includeRunning: false,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data.error).toBe('Failed to generate generic HYROX workout')
    expect(data.code).toBe('INTERNAL_ERROR')

    consoleSpy.mockRestore()
  })

  it('should validate each required field individually', async () => {
    const baseConfig = {
      selectedTimeBox: MOCK_TIME_BOXES[0],
      exerciseCount: 3,
      availableExercises: MOCK_HYROX_EXERCISES.slice(0, 3),
      includeRunning: false,
    }

    const fieldsToTest = [
      { field: 'selectedTimeBox', error: 'selectedTimeBox is required' },
      { field: 'exerciseCount', error: 'exerciseCount is required' },
      { field: 'availableExercises', error: 'availableExercises is required' },
      { field: 'includeRunning', error: 'includeRunning is required' },
    ]

    for (const { field, error } of fieldsToTest) {
      const config = { ...baseConfig }
      delete config[field as keyof typeof config]

      const request = new Request('http://localhost:3000/api/hyroxgeneric', {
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

  it('should return 400 for zero exercise count', async () => {
    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        exerciseCount: 0,
        availableExercises: MOCK_HYROX_EXERCISES.slice(0, 3),
        includeRunning: false,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('exerciseCount must be greater than 0')
    expect(data.code).toBe('VALIDATION_ERROR')
  })

  it('should return 400 for non-array availableExercises', async () => {
    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        exerciseCount: 3,
        availableExercises: 'not an array',
        includeRunning: false,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('availableExercises must be an array')
    expect(data.code).toBe('VALIDATION_ERROR')
  })

  it('should cache generation results for identical requests with the same seed', async () => {
    const mockWorkout = {
      exercises: [{ name: 'SkiErg', amountPerRound: 100, unit: 'distance' }],
      rounds: 4,
      totalTimeRound: 25,
      restPeriodSeconds: 60,
      totalTimeWithRest: 29,
    }

    vi.mocked(generateHyroxGenericWorkout).mockReturnValue(mockWorkout)

    const body = JSON.stringify({
      selectedTimeBox: MOCK_TIME_BOXES[1],
      exerciseCount: 3,
      availableExercises: MOCK_HYROX_EXERCISES.slice(0, 5),
      includeRunning: false,
      seed: 'cache1',
    })

    const response1 = await POST(
      new Request('http://localhost:3000/api/hyroxgeneric', { method: 'POST', body })
    )
    const data1 = await response1.json()

    const response2 = await POST(
      new Request('http://localhost:3000/api/hyroxgeneric', { method: 'POST', body })
    )
    const data2 = await response2.json()

    expect(generateHyroxGenericWorkout).toHaveBeenCalledTimes(1)
    expect(data1).toEqual(data2)
    expect(data1.seed).toBe('cache1')

    const bodyDifferentSeed = JSON.stringify({
      selectedTimeBox: MOCK_TIME_BOXES[1],
      exerciseCount: 3,
      availableExercises: MOCK_HYROX_EXERCISES.slice(0, 5),
      includeRunning: false,
      seed: 'cache2',
    })

    const response3 = await POST(
      new Request('http://localhost:3000/api/hyroxgeneric', {
        method: 'POST',
        body: bodyDifferentSeed,
      })
    )
    const data3 = await response3.json()

    expect(generateHyroxGenericWorkout).toHaveBeenCalledTimes(2)
    expect(data3.seed).toBe('cache2')
  })

  it('should serve a precomputed result for the default config with no seed, skipping the GA solve', async () => {
    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: SEED_TABLE_CONFIG.selectedTimeBox,
        exerciseCount: SEED_TABLE_CONFIG.exerciseCount,
        availableExercises: SEED_TABLE_CONFIG.availableExercises,
        includeRunning: SEED_TABLE_CONFIG.includeRunning,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(SEED_TABLE_SEEDS).toContain(data.seed)
    expect(data).toMatchObject(HYROX_SEED_TABLE[data.seed])
    expect(generateHyroxGenericWorkout).not.toHaveBeenCalled()
  })

  it('should serve the exact precomputed result when the requested seed is in the static table', async () => {
    const seed = SEED_TABLE_SEEDS[0]
    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: SEED_TABLE_CONFIG.selectedTimeBox,
        exerciseCount: SEED_TABLE_CONFIG.exerciseCount,
        availableExercises: SEED_TABLE_CONFIG.availableExercises,
        includeRunning: SEED_TABLE_CONFIG.includeRunning,
        seed,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toEqual({ ...HYROX_SEED_TABLE[seed], seed })
    expect(generateHyroxGenericWorkout).not.toHaveBeenCalled()
  })

  it('should fall back to live generation for the default config when the requested seed is not precomputed', async () => {
    const mockWorkout = {
      exercises: [{ name: 'SkiErg', amountPerRound: 100, unit: 'distance' }],
      rounds: 4,
      totalTimeRound: 25,
      restPeriodSeconds: 60,
      totalTimeWithRest: 29,
    }
    vi.mocked(generateHyroxGenericWorkout).mockReturnValue(mockWorkout)

    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: SEED_TABLE_CONFIG.selectedTimeBox,
        exerciseCount: SEED_TABLE_CONFIG.exerciseCount,
        availableExercises: SEED_TABLE_CONFIG.availableExercises,
        includeRunning: SEED_TABLE_CONFIG.includeRunning,
        seed: 'zzzzzz',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.seed).toBe('zzzzzz')
    expect(generateHyroxGenericWorkout).toHaveBeenCalledTimes(1)
  })

  it('should return 400 for non-number exerciseCount', async () => {
    const request = new Request('http://localhost:3000/api/hyroxgeneric', {
      method: 'POST',
      body: JSON.stringify({
        selectedTimeBox: MOCK_TIME_BOXES[0],
        exerciseCount: 'three',
        availableExercises: MOCK_HYROX_EXERCISES.slice(0, 3),
        includeRunning: false,
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(400)
    expect(data.error).toBe('exerciseCount must be a valid number')
    expect(data.code).toBe('VALIDATION_ERROR')
  })
})
