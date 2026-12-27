import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import {
  getCurrentStreak,
  getLongestStreak,
  getTotalSessions,
  loadHistory,
  markEntryCompleted,
  recordSession,
  saveHistoryEntry,
  setEntryRpe,
} from './workoutHistory'
import type { GeneratedWorkout } from '@/types/workouts'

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

const HISTORY_KEY = 'ironvolume.workoutHistory.v1'
const ACTIVITY_KEY = 'ironvolume.activityDays.v1'
const NOW = new Date(2026, 8, 26, 12, 0, 0)
const workout: GeneratedWorkout = { movements: [], rounds: 3, estimatedTime: 300 }
const gen = () => saveHistoryEntry({ type: 'couplet', focus: 'total', targetTime: 300, workout })

function daysAgo(n: number): number {
  const d = new Date(NOW)
  d.setDate(d.getDate() - n)
  return d.getTime()
}

describe('IV-345: sessions are completions, stats come from an uncapped day record', () => {
  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k]
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('30 consecutive days of sessions give a 30-day streak', () => {
    for (let i = 29; i >= 0; i--) recordSession(daysAgo(i))
    expect(getCurrentStreak()).toBe(30)
    expect(getLongestStreak()).toBe(30)
    expect(getTotalSessions()).toBe(30)
  })

  it('50 re-rolls in one day do not evict older days or count as sessions', () => {
    for (let i = 40; i >= 1; i--) recordSession(daysAgo(i))
    for (let i = 0; i < 50; i++) gen()
    expect(loadHistory().length).toBeLessThanOrEqual(25)
    expect(getLongestStreak()).toBe(40)
    expect(getCurrentStreak()).toBe(40)
    expect(getTotalSessions()).toBe(40)
  })

  it('marking an entry completed records one session, idempotently', () => {
    const e = gen()
    expect(getTotalSessions()).toBe(0)
    expect(markEntryCompleted(e.id)).toBe(true)
    expect(markEntryCompleted(e.id)).toBe(false)
    expect(getTotalSessions()).toBe(1)
    expect(getCurrentStreak()).toBe(1)
    expect(loadHistory()[0].completedAt).toBe(NOW.getTime())
  })

  it('saving RPE marks the entry completed', () => {
    const e = gen()
    setEntryRpe(e.id, [])
    setEntryRpe(e.id, [])
    expect(getTotalSessions()).toBe(1)
  })

  it('migrates existing history into the day record on first read without dropping it', () => {
    const entries = [0, 1, 1, 2].map((n, i) => ({
      id: `m${i}`,
      createdAt: daysAgo(n),
      favourite: false,
      type: 'couplet',
      focus: 'total',
      targetTime: 300,
      workout,
    }))
    store[HISTORY_KEY] = JSON.stringify(entries)
    expect(getCurrentStreak()).toBe(3)
    expect(getTotalSessions()).toBe(4)
    expect(JSON.parse(store[ACTIVITY_KEY]).version).toBe(1)
    expect(loadHistory()).toHaveLength(4)
  })
})
