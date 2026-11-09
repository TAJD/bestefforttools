import { beforeEach, describe, it, expect } from 'vitest'
import {
  getCurrentStreak,
  getExerciseFrequency,
  importHistoryFromJson,
  loadHistory,
  saveHistoryEntry,
  type HistoryEntry,
} from './workoutHistory'
import type { GeneratedWorkout } from '@/types/workouts'

const KEY = 'ironvolume.workoutHistory.v1'
const store: Record<string, string> = {}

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
      for (const k of Object.keys(store)) delete store[k]
    },
  },
})

const workout: GeneratedWorkout = { movements: [], rounds: 3, estimatedTime: 300 }

function entry(i: number, favourite: boolean): HistoryEntry {
  return {
    id: `e${i}`,
    createdAt: 1_700_000_000_000 - i * 1000,
    favourite,
    type: 'couplet',
    focus: 'total',
    targetTime: 300,
    workout,
  }
}

function seed(entries: unknown[]) {
  store[KEY] = JSON.stringify(entries)
}

describe('IV-335: history never drops new entries or favourites', () => {
  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k]
  })

  it('persists a new entry when 25 favourites already exist', () => {
    seed(Array.from({ length: 25 }, (_, i) => entry(i, true)))
    const saved = saveHistoryEntry({ type: 'couplet', focus: 'total', targetTime: 300, workout })
    const ids = loadHistory().map((e) => e.id)
    expect(ids).toContain(saved.id)
    expect(ids.filter((id) => id !== saved.id)).toHaveLength(25)
  })

  it('keeps all 40 favourites when saving', () => {
    seed(Array.from({ length: 40 }, (_, i) => entry(i, true)))
    const saved = saveHistoryEntry({ type: 'couplet', focus: 'total', targetTime: 300, workout })
    const history = loadHistory()
    expect(history.filter((e) => e.favourite)).toHaveLength(40)
    expect(history.map((e) => e.id)).toContain(saved.id)
  })

  it('keeps favourites beyond position 35 when non-favourites are newer', () => {
    const others = Array.from({ length: 36 }, (_, i) => entry(i, false))
    const oldFav = entry(100, true)
    seed([...others, oldFav])
    saveHistoryEntry({ type: 'couplet', focus: 'total', targetTime: 300, workout })
    expect(loadHistory().map((e) => e.id)).toContain('e100')
  })
})

describe('IV-335: malformed entries are dropped instead of crashing', () => {
  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k]
  })

  it('read() drops null elements and entries without workout.movements', () => {
    seed([null, { id: 'x', createdAt: 1, workout: {} }, entry(1, false)])
    expect(loadHistory().map((e) => e.id)).toEqual(['e1'])
    expect(() => getCurrentStreak()).not.toThrow()
    expect(() => getExerciseFrequency('Squat')).not.toThrow()
  })

  it('import drops entries without an array workout.movements', () => {
    const json = JSON.stringify({
      version: 1,
      entries: [{ id: 'x', createdAt: 1, workout: {} }, entry(2, false)],
    })
    importHistoryFromJson(json, 'merge')
    expect(loadHistory().map((e) => e.id)).toEqual(['e2'])
  })
})
