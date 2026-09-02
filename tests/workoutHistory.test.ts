import { beforeEach, beforeAll, afterAll, describe, it, expect } from 'vitest'
import {
  clearHistory,
  getCurrentStreak,
  getDailyWorkoutCounts,
  getExerciseFrequency,
  getLongestStreak,
  hasLoggedHyroxWod,
  historyToCsv,
  loadHistory,
  removeEntry,
  saveHistoryEntry,
  toggleFavourite,
  type HistoryEntry,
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

  it('toggles favorite and keeps it across writes', () => {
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
    // Create one favorite and many non-favorites (>25 cap)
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

  describe('getCurrentStreak', () => {
    const at = (daysAgo: number): HistoryEntry => {
      const d = new Date()
      d.setHours(12, 0, 0, 0)
      d.setDate(d.getDate() - daysAgo)
      return {
        id: `id-${daysAgo}`,
        createdAt: d.getTime(),
        favourite: false,
        type: 'couplet',
        focus: 'total',
        targetTime: 10,
        workout: sampleWorkout,
      }
    }

    it('returns 0 when there are no entries', () => {
      expect(getCurrentStreak([])).toBe(0)
    })

    it('returns 0 when today has no entry, even if recent days do', () => {
      expect(getCurrentStreak([at(1), at(2)])).toBe(0)
    })

    it('counts consecutive days ending today', () => {
      expect(getCurrentStreak([at(0), at(1), at(2)])).toBe(3)
    })

    it('stops at the first gap', () => {
      expect(getCurrentStreak([at(0), at(1), at(3)])).toBe(2)
    })

    it('counts a day once even with multiple entries', () => {
      expect(getCurrentStreak([at(0), at(0), at(1)])).toBe(2)
    })
  })

  describe('getExerciseFrequency', () => {
    const entryWith = (names: string[], daysAgo = 0): HistoryEntry => ({
      id: `e-${names.join('-')}-${daysAgo}`,
      createdAt: Date.now() - daysAgo * 86_400_000,
      favourite: false,
      type: 'couplet',
      focus: 'total',
      targetTime: 10,
      workout: {
        movements: names.map((name) => ({
          exercise: { name } as never,
          units: 10,
        })) as never,
        rounds: 1,
        estimatedTime: 300,
      },
    })

    it('returns 0 when the exercise never appears', () => {
      expect(getExerciseFrequency('Burpee', [entryWith(['Squat']), entryWith(['Push-up'])])).toBe(0)
    })

    it('counts each session containing the exercise (not total occurrences)', () => {
      const entries = [entryWith(['Burpee', 'Squat']), entryWith(['Burpee']), entryWith(['Lunge'])]
      expect(getExerciseFrequency('Burpee', entries)).toBe(2)
    })

    it('respects the lookback window', () => {
      const entries = [
        entryWith(['Burpee']),
        entryWith(['Burpee']),
        entryWith(['Burpee']),
        entryWith(['Burpee']),
        entryWith(['Burpee']), // 5th — outside default lookback of 5? actually inside
      ]
      // default lookback 5
      expect(getExerciseFrequency('Burpee', entries)).toBe(5)
      // explicit lookback of 2
      expect(getExerciseFrequency('Burpee', entries, 2)).toBe(2)
    })
  })

  describe('getLongestStreak', () => {
    const entryAt = (daysAgo: number, id = `id-${daysAgo}`): HistoryEntry => {
      const d = new Date()
      d.setHours(12, 0, 0, 0)
      d.setDate(d.getDate() - daysAgo)
      return {
        id,
        createdAt: d.getTime(),
        favourite: false,
        type: 'couplet',
        focus: 'total',
        targetTime: 10,
        workout: sampleWorkout,
      }
    }

    it('returns 0 for empty history', () => {
      expect(getLongestStreak([])).toBe(0)
    })

    it('counts the longest historical run, even if not current', () => {
      // 5-day run a week ago, 2-day run now → longest is 5
      const entries = [
        entryAt(0),
        entryAt(1),
        entryAt(7),
        entryAt(8),
        entryAt(9),
        entryAt(10),
        entryAt(11),
      ]
      expect(getLongestStreak(entries)).toBe(5)
    })

    it('treats multiple entries on one day as one streak day', () => {
      const entries = [entryAt(0, 'a'), entryAt(0, 'b'), entryAt(1, 'c')]
      expect(getLongestStreak(entries)).toBe(2)
    })
  })

  describe('getDailyWorkoutCounts', () => {
    it('returns N buckets oldest-first ending today', () => {
      const counts = getDailyWorkoutCounts([], 7)
      expect(counts).toHaveLength(7)
      expect(counts[6].count).toBe(0) // today, no entries
    })

    it('counts multiple entries on the same day', () => {
      const today = new Date()
      const e: HistoryEntry = {
        id: 'a',
        createdAt: today.getTime(),
        favourite: false,
        type: 'couplet',
        focus: 'total',
        targetTime: 10,
        workout: sampleWorkout,
      }
      const counts = getDailyWorkoutCounts([e, { ...e, id: 'b' }, { ...e, id: 'c' }], 3)
      expect(counts[2].count).toBe(3)
    })
  })

  describe('historyToCsv', () => {
    it('emits a header row and one row per entry', () => {
      const e: HistoryEntry = {
        id: 'a',
        createdAt: new Date('2026-04-27T10:00:00Z').getTime(),
        favourite: false,
        type: 'couplet',
        focus: 'total',
        targetTime: 10,
        workout: { ...sampleWorkout, estimatedTime: 600 },
      }
      const csv = historyToCsv([e])
      const lines = csv.split('\n')
      expect(lines[0]).toBe('date,type,focus,target,movements,estimatedMinutes,seed')
      expect(lines[1]).toContain('couplet,total,10,0,10,')
      expect(lines).toHaveLength(2)
    })

    it('returns header-only for empty history', () => {
      expect(historyToCsv([])).toBe('date,type,focus,target,movements,estimatedMinutes,seed')
    })
  })

  describe('hasLoggedHyroxWod', () => {
    it('is false when no hyrox-wod entry exists for the date', () => {
      saveHistoryEntry({ type: 'couplet', focus: 'total', targetTime: 10, workout: sampleWorkout })
      expect(hasLoggedHyroxWod('2026-09-02')).toBe(false)
    })

    it('is true once a hyrox-wod entry is saved for that date', () => {
      saveHistoryEntry({
        type: 'hyrox-wod',
        focus: 'total',
        targetTime: 12,
        workout: { movements: [], rounds: 1, estimatedTime: 720 },
        source: 'hyrox-wod',
        hyroxDateKey: '2026-09-02',
      })
      expect(hasLoggedHyroxWod('2026-09-02')).toBe(true)
      expect(hasLoggedHyroxWod('2026-09-01')).toBe(false)
    })
  })
})
