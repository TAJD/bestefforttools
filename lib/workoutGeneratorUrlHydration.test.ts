import { describe, it, expect } from 'vitest'
import { hydrateFromUrl } from './workoutGeneratorUrlHydration'
import { sanitizeGeneratorPrefs } from './userPrefs'
import { EXERCISES } from './workoutConstants'

function encode(payload: unknown): string {
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
}

const DEFAULTS = {
  focus: 'total' as const,
  type: 'couplet' as const,
  targetTime: 300,
  equipment: ['Body weight' as const],
  emomMode: 'single' as const,
  emomInterval: 1,
  emomTotal: 10,
}

const pushUps = EXERCISES.find((e) => e.name === 'Push-up')!
const squats = EXERCISES.find((e) => e.name === 'Squat')!

const VALID = {
  type: 'couplet',
  focus: 'total',
  targetTime: 600,
  workout: {
    movements: [
      { exercise: pushUps, units: 10 },
      { exercise: squats, units: 15 },
    ],
    rounds: 5,
    estimatedTime: 600,
  },
}

describe('IV-334: ?w= payload validation', () => {
  it('ignores an empty object payload', () => {
    const params = new URLSearchParams({ w: encode({}) })
    expect(hydrateFromUrl(params).fullWorkout).toBeNull()
  })

  it('ignores garbage base64', () => {
    const params = new URLSearchParams({ w: '%%%not-base64!!' })
    expect(hydrateFromUrl(params).fullWorkout).toBeNull()
  })

  it('ignores payloads with unknown exercises or out-of-range numbers', () => {
    const unknown = structuredClone(VALID)
    unknown.workout.movements[0].exercise = { ...pushUps, name: 'Rocket jumps' }
    expect(hydrateFromUrl(new URLSearchParams({ w: encode(unknown) })).fullWorkout).toBeNull()

    const negative = { ...VALID, targetTime: -5 }
    expect(hydrateFromUrl(new URLSearchParams({ w: encode(negative) })).fullWorkout).toBeNull()

    const badType = { ...VALID, type: 'marathon' }
    expect(hydrateFromUrl(new URLSearchParams({ w: encode(badType) })).fullWorkout).toBeNull()
  })

  it.each([
    ['movements', { movements: Array(10_000).fill(VALID.workout.movements[0]) }],
    ['ladder rungs', { scheme: { kind: 'ladder', rungs: Array(10_000).fill(1) } }],
    [
      'EMOM schedule',
      {
        emom: {
          mode: 'single',
          intervalSeconds: 60,
          totalMinutes: 10,
          schedule: Array(10_000).fill(VALID.workout.movements),
        },
      },
    ],
    ['a movement without an exercise', { movements: [{ units: 1 }] }],
    ['a non-array movement list', { movements: { length: 1e9 } }],
  ])('rejects oversized or malformed %s', (_label, workout) => {
    const payload = { ...VALID, workout: { ...VALID.workout, ...workout } }
    expect(hydrateFromUrl(new URLSearchParams({ w: encode(payload) })).fullWorkout).toBeNull()
  })

  it('accepts a valid payload and resolves exercises to the canonical catalogue', () => {
    const tampered = structuredClone(VALID)
    tampered.workout.movements[0].exercise = { ...pushUps, icon: 'skull' }
    const result = hydrateFromUrl(new URLSearchParams({ w: encode(tampered) })).fullWorkout
    expect(result).not.toBeNull()
    expect(result!.type).toBe('couplet')
    expect(result!.workout.movements.map((m) => m.exercise)).toEqual([pushUps, squats])
    expect(result!.workout.movements.map((m) => m.units)).toEqual([10, 15])
  })
})

describe('IV-334: stored generator prefs tolerate invalid fields', () => {
  it('falls back to defaults for undefined or invalid fields', () => {
    const out = sanitizeGeneratorPrefs(
      { type: undefined, focus: 'sideways', targetTime: -5, equipment: 'Rower', emomTotal: 20 },
      DEFAULTS
    )
    expect(out).toEqual({ ...DEFAULTS, emomTotal: 20, formatOptions: {} })
  })

  it('keeps valid stored values', () => {
    const stored = {
      focus: 'upper',
      type: 'emom',
      targetTime: 600,
      equipment: ['Kettlebell', 'Rower'],
      emomMode: 'combo',
      emomInterval: 2,
      emomTotal: 12,
      formatOptions: { ladderShape: 'down' },
    }
    expect(sanitizeGeneratorPrefs(stored, DEFAULTS)).toEqual(stored)
  })

  it('handles non-object input', () => {
    expect(sanitizeGeneratorPrefs(null, DEFAULTS)).toEqual(DEFAULTS)
    expect(sanitizeGeneratorPrefs('x', DEFAULTS)).toEqual(DEFAULTS)
  })
})
