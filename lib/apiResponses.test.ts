import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  internalErrorResponse,
  parseErrorResponse,
  validationErrorResponse,
  workoutErrorResponse,
} from './apiResponses'
import { WorkoutValidationError } from './hyroxWorkoutGenerator'

const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})

afterEach(() => consoleSpy.mockClear())

describe('apiResponses', () => {
  it('validationErrorResponse returns 400 + VALIDATION_ERROR', async () => {
    const res = validationErrorResponse('bad input')
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body).toEqual({ error: 'bad input', code: 'VALIDATION_ERROR' })
  })

  it('parseErrorResponse returns 400 + PARSE_ERROR', async () => {
    const res = parseErrorResponse()
    expect(res.status).toBe(400)
    const body = await res.json()
    expect(body.code).toBe('PARSE_ERROR')
  })

  it('internalErrorResponse returns 500 + INTERNAL_ERROR', async () => {
    const res = internalErrorResponse('Failed to do thing')
    expect(res.status).toBe(500)
    const body = await res.json()
    expect(body).toEqual({ error: 'Failed to do thing', code: 'INTERNAL_ERROR' })
  })

  describe('workoutErrorResponse', () => {
    it('maps WorkoutValidationError to 400 VALIDATION_ERROR', async () => {
      const res = workoutErrorResponse(new WorkoutValidationError('nope'), 'do thing')
      expect(res.status).toBe(400)
      const body = await res.json()
      expect(body).toEqual({ error: 'nope', code: 'VALIDATION_ERROR' })
    })

    it('maps SyntaxError to 400 PARSE_ERROR', async () => {
      const res = workoutErrorResponse(new SyntaxError('bad json'), 'do thing')
      expect(res.status).toBe(400)
      const body = await res.json()
      expect(body.code).toBe('PARSE_ERROR')
    })

    it('maps other errors to 500 INTERNAL_ERROR with the supplied label', async () => {
      const res = workoutErrorResponse(new Error('boom'), 'do thing')
      expect(res.status).toBe(500)
      const body = await res.json()
      expect(body).toEqual({ error: 'Failed to do thing', code: 'INTERNAL_ERROR' })
      expect(consoleSpy).toHaveBeenCalled()
    })
  })
})
