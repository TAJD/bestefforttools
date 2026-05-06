import { describe, it, expect, vi, beforeEach } from 'vitest'
import { POST } from './route'
import { generateWorkout } from '@/lib/workoutGenerator'

// Mock the workout generator
vi.mock('@/lib/workoutGenerator', () => ({
  generateWorkout: vi.fn(),
}))

describe('Workout API Route', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should generate a workout successfully', async () => {
    const mockWorkout = {
      movements: [
        {
          exercise: {
            name: 'Push-ups',
            type: ['upper', 'total'],
            modality: 'reps',
            icon: 'arrow-down-up',
          },
          units: 10,
        },
      ],
      rounds: 3,
      estimatedTime: 180,
    }

    // Mock the generator response
    vi.mocked(generateWorkout).mockReturnValue(mockWorkout)

    const request = new Request('http://localhost:3000/api/workouts', {
      method: 'POST',
      body: JSON.stringify({
        focus: 'total',
        type: 'couplet',
        targetTime: 300,
        availableEquipment: ['Body weight'],
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toMatchObject(mockWorkout)
    expect(data.seed).toMatch(/^[a-z0-9]{6}$/)
    expect(generateWorkout).toHaveBeenCalledTimes(1)
  })

  it('should handle invalid JSON payload', async () => {
    const request = new Request('http://localhost:3000/api/workouts', {
      method: 'POST',
      body: 'invalid json',
    })

    const response = await POST(request)
    const data = await response.json()

    // Bad JSON now routes through workoutErrorResponse → 400 PARSE_ERROR.
    // Previously returned 500 with a generic message; that was a latent bug.
    expect(response.status).toBe(400)
    expect(data).toEqual({ error: 'Invalid JSON in request body', code: 'PARSE_ERROR' })
  })

  it('should handle generator errors', async () => {
    vi.mocked(generateWorkout).mockImplementation(() => {
      throw new Error('Generator error')
    })

    const request = new Request('http://localhost:3000/api/workouts', {
      method: 'POST',
      body: JSON.stringify({
        focus: 'total',
        type: 'couplet',
        targetTime: 300,
        availableEquipment: ['Body weight'],
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(500)
    expect(data).toEqual({ error: 'Failed to generate workout', code: 'INTERNAL_ERROR' })
  })

  it('should validate required fields', async () => {
    const request = new Request('http://localhost:3000/api/workouts', {
      method: 'POST',
      body: JSON.stringify({
        // Missing required fields
        focus: 'total',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    // Missing required fields now route through WorkoutValidationError → 400 VALIDATION_ERROR.
    // Previously returned 500; that was a latent bug masked by the inline error handler.
    expect(response.status).toBe(400)
    expect(data.code).toBe('VALIDATION_ERROR')
  })

  it('should generate a 21-15-9 workout successfully', async () => {
    const mockWorkout = {
      movements: [
        {
          exercise: {
            name: 'Thrusters',
            type: ['total'],
            modality: 'reps',
            icon: 'dumbbell',
          },
          units: 21,
        },
        {
          exercise: {
            name: 'Burpees',
            type: ['total'],
            modality: 'reps',
            icon: 'arrow-down-up',
          },
          units: 21,
        },
      ],
      rounds: 3,
      estimatedTime: 600,
    }

    vi.mocked(generateWorkout).mockReturnValue(mockWorkout)

    const request = new Request('http://localhost:3000/api/workouts', {
      method: 'POST',
      body: JSON.stringify({
        focus: 'total',
        type: '21-15-9',
        targetTime: 600,
        availableEquipment: ['Dumbbell', 'Body weight'],
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data).toMatchObject(mockWorkout)
    expect(data.seed).toMatch(/^[a-z0-9]{6}$/)
    expect(generateWorkout).toHaveBeenCalledWith(
      expect.objectContaining({
        focus: 'total',
        type: '21-15-9',
        targetTime: 600,
        availableEquipment: ['Dumbbell', 'Body weight'],
      })
    )
  })

  it('should handle 21-15-9 workout with any targetTime value (time is ignored)', async () => {
    const mockWorkout = {
      movements: [
        {
          exercise: {
            name: 'Squats',
            type: ['total'],
            modality: 'reps',
            icon: 'dumbbell',
          },
          units: 21,
        },
      ],
      rounds: 3,
      estimatedTime: 300,
    }

    vi.mocked(generateWorkout).mockReturnValue(mockWorkout)

    // targetTime should be ignored for 21-15-9, but API should still accept it
    const request = new Request('http://localhost:3000/api/workouts', {
      method: 'POST',
      body: JSON.stringify({
        focus: 'total',
        type: '21-15-9',
        targetTime: 999999, // Large number that would normally be invalid
        availableEquipment: ['Body weight'],
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.rounds).toBe(3) // Should always be 3 for 21-15-9
    expect(generateWorkout).toHaveBeenCalledWith(
      expect.objectContaining({
        focus: 'total',
        type: '21-15-9',
        targetTime: 999999,
        availableEquipment: ['Body weight'],
      })
    )
  })

  it('honors a provided seed and round-trips it in the response', async () => {
    vi.mocked(generateWorkout).mockReturnValue({
      movements: [],
      rounds: 1,
      estimatedTime: 60,
    })

    const request = new Request('http://localhost:3000/api/workouts', {
      method: 'POST',
      body: JSON.stringify({
        focus: 'total',
        type: 'couplet',
        targetTime: 300,
        availableEquipment: ['Body weight'],
        seed: 'abc123',
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.seed).toBe('abc123')
  })

  it('rejects malformed seeds and falls back to a fresh one', async () => {
    vi.mocked(generateWorkout).mockReturnValue({
      movements: [],
      rounds: 1,
      estimatedTime: 60,
    })

    const request = new Request('http://localhost:3000/api/workouts', {
      method: 'POST',
      body: JSON.stringify({
        focus: 'total',
        type: 'couplet',
        targetTime: 300,
        availableEquipment: ['Body weight'],
        seed: 'BADBAD!', // not valid (uppercase + punctuation)
      }),
    })

    const response = await POST(request)
    const data = await response.json()

    expect(response.status).toBe(200)
    expect(data.seed).toMatch(/^[a-z0-9]{6}$/)
    expect(data.seed).not.toBe('BADBAD!')
  })
})
