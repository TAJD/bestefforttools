import { beforeEach, beforeAll, afterAll, describe, it, expect } from 'vitest'
import {
  clearHistory,
  loadHistory,
  removeEntry,
  saveHistoryEntry,
  toggleFavourite,
} from '@/lib/workoutHistory'
import type { GeneratedWorkout } from '@/types/workouts'

const sampleWorkout: GeneratedWorkout = {
  movements: [],
  rounds: 3,
  estimatedTime: 300,
}

// The global setup mocks localStorage with bare vi.fn()s — override with an in-memory
// implementation for these tests so persistence actually works.
describe('workoutHistory', () => {
  let store: Record<string, string>
  const originalLocalStorage = Object.getOwnPropertyDescriptor(window, 'localStorage')

  beforeAll(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => (k in store ? store[k] : null),
        setItem: (k: string, v: string) => {
          store[k] = v
        },
        removeItem: (k: string) => {
          delete store[k]
        },
        clear: () => {
          store = {}
        },
      },
    })
  })

  afterAll(() => {
    if (originalLocalStorage) Object.defineProperty(window, 'localStorage', originalLocalStorage)
  })

  beforeEach(() => {
    store = {}
    clearHistory()
  })

  it('saves and reads a history entry', () => {
    const entry = saveHistoryEntry({
      type: 'couplet',
      focus: 'total',
      targetTime: 10,
      workout: sampleWorkout,
    })
    expect(entry.id).toBeTruthy()
    expect(entry.favourite).toBe(false)
    const history = loadHistory()
    expect(history).toHaveLength(1)
    expect(history[0].id).toBe(entry.id)
  })

  it('toggles favourite and keeps it across writes', () => {
    const entry = saveHistoryEntry({
      type: 'couplet',
      focus: 'total',
      targetTime: 10,
      workout: sampleWorkout,
    })
    const updated = toggleFavourite(entry.id)
    expect(updated[0].favourite).toBe(true)
    const toggledBack = toggleFavourite(entry.id)
    expect(toggledBack[0].favourite).toBe(false)
  })

  it('caps non-favourites but preserves favourites past the cap', () => {
    // Create one favourite and many non-favourites (>25 cap)
    const favEntry = saveHistoryEntry({
      type: 'couplet',
      focus: 'total',
      targetTime: 10,
      workout: sampleWorkout,
    })
    toggleFavourite(favEntry.id)
    for (let i = 0; i < 40; i++) {
      saveHistoryEntry({
        type: 'couplet',
        focus: 'total',
        targetTime: 10,
        workout: sampleWorkout,
      })
    }
    const history = loadHistory()
    expect(history.some((e) => e.id === favEntry.id && e.favourite)).toBe(true)
    expect(history.length).toBeLessThanOrEqual(26)
  })

  it('removes entries by id', () => {
    const a = saveHistoryEntry({
      type: 'couplet',
      focus: 'total',
      targetTime: 10,
      workout: sampleWorkout,
    })
    const b = saveHistoryEntry({
      type: 'triplet',
      focus: 'upper',
      targetTime: 15,
      workout: sampleWorkout,
    })
    const after = removeEntry(a.id)
    expect(after.map((e) => e.id)).toEqual([b.id])
  })
})
