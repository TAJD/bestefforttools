import { beforeEach, describe, expect, it, vi } from 'vitest'
import { STORAGE_KEYS } from '@/lib/storageKeys'
import { loadPrefs } from '@/lib/userPrefs'
import { getExerciseFrequency, loadHistory } from '@/lib/workoutHistory'
import { hydrateFromUrl } from '@/lib/workoutGeneratorUrlHydration'
import { canonicalExerciseName, EXERCISES, LEGACY_EXERCISE_NAMES } from '@/lib/workoutConstants'

const entry = (id: string, name: string, extra: Record<string, unknown> = {}) => ({
  id,
  createdAt: 1,
  favourite: false,
  type: 'couplet',
  focus: 'total',
  targetTime: 600,
  workout: {
    movements: [{ exercise: { ...EXERCISES[0], name }, units: 10 }],
    rounds: 5,
    estimatedTime: 600,
  },
  ...extra,
})

describe('legacy (plural) exercise names', () => {
  const store = new Map<string, string>()
  beforeEach(() => {
    store.clear()
    vi.mocked(window.localStorage.getItem).mockImplementation((k) => store.get(k) ?? null)
    vi.mocked(window.localStorage.setItem).mockImplementation((k, v) => {
      store.set(k, String(v))
    })
  })

  it('maps every legacy name to an exercise that exists', () => {
    const names = new Set(EXERCISES.map((exercise) => exercise.name))
    Object.values(LEGACY_EXERCISE_NAMES).forEach((name) => expect(names.has(name), name).toBe(true))
    expect(canonicalExerciseName('Cleans')).toBe('Clean')
    expect(canonicalExerciseName('Snatch')).toBe('Snatch')
  })

  it('keeps saved favourites and bans working', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.userPrefs,
      JSON.stringify({ version: 1, favorites: ['Push-ups', 'Push-up'], banned: ['Burpees'] })
    )
    const prefs = loadPrefs()
    expect(prefs.favorites).toEqual(['Push-up'])
    expect(prefs.banned).toEqual(['Burpee'])
  })

  it('reads old history under the new names, leaving HYROX entries alone', () => {
    window.localStorage.setItem(
      STORAGE_KEYS.workoutHistory,
      JSON.stringify([
        entry('a', 'Wall Balls'),
        entry('b', 'Wall Balls', { type: 'hyrox-wod', source: 'hyrox-wod' }),
      ])
    )
    const [generator, hyrox] = loadHistory()
    expect(generator.workout.movements[0].exercise.name).toBe('Wall Ball')
    expect(hyrox.workout.movements[0].exercise.name).toBe('Wall Balls')
    expect(getExerciseFrequency('Wall Ball', loadHistory())).toBeGreaterThan(0)
  })

  it('hydrates an old ?w= share link that uses plural names', () => {
    const payload = {
      type: 'couplet',
      focus: 'total',
      targetTime: 600,
      workout: {
        movements: [
          { exercise: { name: 'Push-ups' }, units: 10 },
          { exercise: { name: 'Squats' }, units: 15 },
        ],
        rounds: 5,
        estimatedTime: 600,
      },
    }
    const w = btoa(JSON.stringify(payload))
    const hydrated = hydrateFromUrl(new URLSearchParams({ w }))
    expect(hydrated.fullWorkout?.workout.movements.map((m) => m.exercise.name)).toEqual([
      'Push-up',
      'Squat',
    ])
  })
})
