import { describe, it, expect } from 'vitest'
import { POST } from './route'
import { HYROX_EXERCISES } from '@/lib/hyroxExerciseData'

function makeRequest(body: unknown): Request {
  return new Request('http://localhost:3000/api/hyroxwod', {
    method: 'POST',
    body: JSON.stringify(body),
  })
}

describe('POST /api/hyroxwod', () => {
  it('returns an AMRAP workout for a valid request', async () => {
    const res = await POST(
      makeRequest({
        format: 'amrap',
        exercises: HYROX_EXERCISES.slice(0, 3),
        durationMinutes: 12,
      })
    )
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.format).toBe('amrap')
    expect(data.durationMinutes).toBe(12)
    expect(data.prescriptions.length).toBe(3)
  })

  it('returns 21-15-9 rounds', async () => {
    const res = await POST(
      makeRequest({ format: '21-15-9', exercises: HYROX_EXERCISES.slice(0, 2) })
    )
    expect(res.status).toBe(200)
    const data = await res.json()
    expect(data.format).toBe('21-15-9')
    expect(data.rounds.map((r: { reps: number }) => r.reps)).toEqual([21, 15, 9])
  })

  it('rejects missing format', async () => {
    const res = await POST(makeRequest({ exercises: HYROX_EXERCISES.slice(0, 2) }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe('VALIDATION_ERROR')
  })

  it('rejects unknown format', async () => {
    const res = await POST(makeRequest({ format: 'bogus', exercises: HYROX_EXERCISES.slice(0, 2) }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe('VALIDATION_ERROR')
  })

  it('rejects empty exercises', async () => {
    const res = await POST(makeRequest({ format: 'amrap', exercises: [] }))
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe('VALIDATION_ERROR')
  })

  it('rejects too many stations for 21-15-9', async () => {
    const res = await POST(
      makeRequest({ format: '21-15-9', exercises: HYROX_EXERCISES.slice(0, 4) })
    )
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe('VALIDATION_ERROR')
  })

  it('rejects malformed JSON', async () => {
    const req = new Request('http://localhost:3000/api/hyroxwod', {
      method: 'POST',
      body: 'not-json',
    })
    const res = await POST(req)
    expect(res.status).toBe(400)
    const data = await res.json()
    expect(data.code).toBe('PARSE_ERROR')
  })
})
