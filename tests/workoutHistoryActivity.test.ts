import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import {
  entryActivity,
  getCurrentStreak,
  getExerciseFrequency,
  getTotalSessions,
  hasLoggedActivity,
  historyToCsv,
  historyToJson,
  importHistoryFromJson,
  loadHistory,
  logActivity,
  recordSession,
  saveHistoryEntry,
  setEntryRpe,
  subscribeHistory,
  type ToolActivity,
} from '@/lib/workoutHistory'

const HISTORY_KEY = 'ironvolume.workoutHistory.v1'
const NOW = new Date(2026, 8, 26, 12, 0, 0)

const oldHyroxEntry = {
  id: 'old-hyrox',
  createdAt: NOW.getTime() - 86_400_000,
  completedAt: NOW.getTime() - 86_400_000,
  favourite: false,
  type: 'hyrox-wod',
  focus: 'total',
  targetTime: 20,
  workout: { movements: [], rounds: 1, estimatedTime: 1200 },
  source: 'hyrox-wod',
  hyroxDateKey: '2026-09-25',
}

const oldGeneratorEntry = {
  id: 'old-gen',
  createdAt: NOW.getTime() - 2 * 86_400_000,
  favourite: true,
  type: 'couplet',
  focus: 'total',
  targetTime: 10,
  workout: {
    movements: [{ exercise: { name: 'Burpee', timePerStandardMeasure: 3 }, units: 10 }],
    rounds: 3,
    estimatedTime: 600,
  },
}

const oldExport = JSON.stringify({
  version: 1,
  exportedAt: '2026-09-25T10:00:00.000Z',
  entries: [oldHyroxEntry, oldGeneratorEntry],
})

const deck: ToolActivity = {
  tool: 'deck-of-cards',
  title: 'Deck of Cards',
  summary: '52 of 52 cards',
  href: '/deckofcards',
  key: 'deck-of-cards:1',
}

describe('IV-108: every completed workout counts', () => {
  const store: Record<string, string> = {}
  const original = Object.getOwnPropertyDescriptor(window, 'localStorage')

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
    if (original) Object.defineProperty(window, 'localStorage', original)
  })
  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k]
    vi.useFakeTimers()
    vi.setSystemTime(NOW)
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('loads old stored entries unchanged', () => {
    store[HISTORY_KEY] = JSON.stringify([oldHyroxEntry, oldGeneratorEntry])
    expect(loadHistory()).toEqual([oldHyroxEntry, oldGeneratorEntry])
  })

  it('imports an old version 1 export unchanged', () => {
    expect(importHistoryFromJson(oldExport).imported).toBe(2)
    expect(loadHistory()).toEqual([oldHyroxEntry, oldGeneratorEntry])
  })

  it('treats an old daily HYROX entry as that date, already logged, with a link', () => {
    store[HISTORY_KEY] = JSON.stringify([oldHyroxEntry])
    expect(hasLoggedActivity('hyrox-wod:2026-09-25')).toBe(true)
    expect(entryActivity(loadHistory()[0])).toMatchObject({
      tool: 'hyrox-wod',
      title: 'HYROX WOD of the day',
      href: '/hyrox-wod/2026-09-25',
    })
  })

  it('logs one entry and one session, once per key', () => {
    expect(logActivity(deck, 12)).not.toBeNull()
    expect(logActivity(deck, 12)).toBeNull()
    expect(loadHistory()).toHaveLength(1)
    expect(loadHistory()[0]).toMatchObject({
      type: 'activity',
      activity: deck,
      targetTime: 12,
      completedAt: NOW.getTime(),
      workout: { movements: [], estimatedTime: 720 },
    })
    expect(getTotalSessions()).toBe(1)
    expect(logActivity({ ...deck, key: 'deck-of-cards:2' }, 12)).not.toBeNull()
    expect(getTotalSessions()).toBe(2)
  })

  it('round-trips activity entries through export and import', () => {
    logActivity(deck, 12)
    const json = historyToJson()
    for (const k of Object.keys(store)) delete store[k]
    importHistoryFromJson(json)
    expect(entryActivity(loadHistory()[0])).toEqual(deck)
    expect(historyToCsv()).toContain(',deck-of-cards,')
  })

  it('rejects activity entries that are malformed or link off-site', () => {
    const base = { ...oldHyroxEntry, type: 'activity', source: undefined }
    const entries = [
      { ...base, id: 'a' },
      { ...base, id: 'b', activity: { ...deck, href: 'javascript:alert(1)' } },
      { ...base, id: 'c', activity: { ...deck, href: '//evil.example' } },
      { ...base, id: 'd', activity: { ...deck, title: 4 } },
      { ...base, id: 'e', activity: { ...deck, href: '/\t/evil.example' } },
      { ...base, id: 'f', activity: { ...deck, href: '/\n\\evil.example' } },
      { ...base, id: 'g', activity: { ...deck, tool: 'toString' } },
      { ...oldGeneratorEntry, id: 'h', activity: { ...deck, href: 'https://evil.example' } },
      { ...oldHyroxEntry, id: 'i', activity: { ...deck, href: 'https://evil.example' } },
    ]
    store[HISTORY_KEY] = JSON.stringify(entries)
    expect(loadHistory()).toEqual([])
  })

  it('keeps entries without movements out of exercise frequency and RPE safe', () => {
    store[HISTORY_KEY] = JSON.stringify([oldGeneratorEntry])
    for (let i = 0; i < 5; i++) logActivity({ ...deck, key: `k${i}` }, 1)
    expect(getExerciseFrequency('Burpee', loadHistory(), 4)).toBe(1)
    const id = loadHistory()[0].id
    expect(() => setEntryRpe(id, [])).not.toThrow()
  })

  it('does not evict completed workouts to make room for generated ones', () => {
    logActivity(deck, 12)
    for (let i = 0; i < 30; i++) {
      vi.advanceTimersByTime(1000)
      saveHistoryEntry({
        type: 'couplet',
        focus: 'total',
        targetTime: 10,
        workout: { movements: [], rounds: 3, estimatedTime: 300 },
      })
    }
    expect(loadHistory()).toHaveLength(25)
    expect(hasLoggedActivity(deck.key)).toBe(true)
  })

  it('tells subscribers when history changes', () => {
    const onChange = vi.fn()
    const unsubscribe = subscribeHistory(onChange)
    logActivity(deck, 12)
    expect(onChange).toHaveBeenCalled()
    unsubscribe()
    onChange.mockClear()
    logActivity({ ...deck, key: 'other' }, 12)
    expect(onChange).not.toHaveBeenCalled()
  })

  describe('current streak', () => {
    const daysAgo = (n: number) => new Date(2026, 8, 26 - n, 12).getTime()

    it('counts today when done today', () => {
      for (const n of [0, 1, 2]) recordSession(daysAgo(n))
      expect(getCurrentStreak()).toBe(3)
    })

    it('stays alive when done yesterday but not yet today', () => {
      for (const n of [1, 2]) recordSession(daysAgo(n))
      expect(getCurrentStreak()).toBe(2)
    })

    it('breaks after a full missed day', () => {
      for (const n of [2, 3]) recordSession(daysAgo(n))
      expect(getCurrentStreak()).toBe(0)
    })
  })
})
