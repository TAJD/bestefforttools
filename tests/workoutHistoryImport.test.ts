import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest'
import {
  getTotalSessions,
  importHistoryFromJson,
  loadHistory,
  markEntryCompleted,
  saveHistoryEntry,
} from '@/lib/workoutHistory'
import { EXERCISES } from '@/lib/workoutConstants'
import type { GeneratedWorkout } from '@/types/workouts'

const workout: GeneratedWorkout = {
  movements: [{ exercise: EXERCISES[0], units: 10 }],
  rounds: 3,
  estimatedTime: 300,
}

const entry = (id: string, createdAt: number, extra: Record<string, unknown> = {}) => ({
  id,
  createdAt,
  type: 'couplet',
  focus: 'total',
  targetTime: 5,
  workout,
  ...extra,
})

const envelope = (entries: unknown[]) => JSON.stringify({ version: 1, entries })

describe('history import and completion', () => {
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
      },
    })
  })

  afterAll(() => {
    if (originalLocalStorage) Object.defineProperty(window, 'localStorage', originalLocalStorage)
  })

  beforeEach(() => {
    store = {}
  })

  it('skips an entry with a malformed movement instead of blanking history (IV-402)', () => {
    saveHistoryEntry({ type: 'couplet', focus: 'total', targetTime: 5, workout })
    const bad = entry('bad', 2, { workout: { ...workout, movements: [{}] } })

    const result = importHistoryFromJson(envelope([bad, entry('good', 3)]), 'merge')

    expect(result).toEqual({ imported: 1, skipped: 1, total: 2 })
    expect(loadHistory()).toHaveLength(2)
  })

  it('reports what was actually kept when the merge is trimmed', () => {
    const many = Array.from({ length: 40 }, (_, i) => entry(`e${i}`, i + 1))

    const result = importHistoryFromJson(envelope(many), 'merge')

    expect(result.total).toBe(loadHistory().length)
    expect(result.imported).toBe(result.total)
    expect(result.skipped).toBe(40 - result.total)
  })

  it('counts imported completed sessions once', () => {
    const done = entry('done', 1_700_000_000_000, { completedAt: 1_700_000_000_000 })

    importHistoryFromJson(envelope([done]), 'merge')
    importHistoryFromJson(envelope([done]), 'merge')

    expect(getTotalSessions()).toBe(1)
  })

  it('records a new session when a completed workout is repeated (IV-403)', () => {
    const saved = saveHistoryEntry({ type: 'couplet', focus: 'total', targetTime: 5, workout })
    const before = getTotalSessions()

    expect(markEntryCompleted(saved.id)).toBe(true)
    expect(markEntryCompleted(saved.id)).toBe(false)
    expect(markEntryCompleted(saved.id, Date.now(), { repeat: true })).toBe(true)

    expect(getTotalSessions()).toBe(before + 2)
  })
})
