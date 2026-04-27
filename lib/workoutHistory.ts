'use client'

import type { GeneratedWorkout, WorkoutFocus, WorkoutType } from '@/types/workouts'

export interface HistoryEntry {
  id: string
  createdAt: number
  favourite: boolean
  type: WorkoutType
  focus: WorkoutFocus
  targetTime: number
  workout: GeneratedWorkout
}

const KEY = 'ironvolume.workoutHistory.v1'
const MAX_ENTRIES = 25

function read(): HistoryEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as HistoryEntry[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function write(entries: HistoryEntry[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(entries))
  } catch {
    // storage full — drop silently
  }
}

export function loadHistory(): HistoryEntry[] {
  return read()
}

export function saveHistoryEntry(
  entry: Omit<HistoryEntry, 'id' | 'createdAt' | 'favourite'>
): HistoryEntry {
  const now = Date.now()
  const newEntry: HistoryEntry = {
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now,
    favourite: false,
    ...entry,
  }
  const existing = read()
  const next = [newEntry, ...existing].slice(0, MAX_ENTRIES + 10)
  // Keep all favourites + newest non-favourites up to MAX_ENTRIES total.
  const favourites = next.filter((e) => e.favourite)
  const others = next.filter((e) => !e.favourite)
  const trimmedOthers = others.slice(0, Math.max(0, MAX_ENTRIES - favourites.length))
  write([...favourites, ...trimmedOthers].sort((a, b) => b.createdAt - a.createdAt))
  return newEntry
}

export function toggleFavourite(id: string): HistoryEntry[] {
  const entries = read().map((e) => (e.id === id ? { ...e, favourite: !e.favourite } : e))
  write(entries)
  return entries
}

export function removeEntry(id: string): HistoryEntry[] {
  const entries = read().filter((e) => e.id !== id)
  write(entries)
  return entries
}

export function clearHistory() {
  write([])
}

/**
 * Count how many of the last `lookback` workouts contain a given exercise
 * (matched by name). Used to surface "you've done this 3 sessions running"
 * style hints in the generator.
 */
export function getExerciseFrequency(
  exerciseName: string,
  entries: HistoryEntry[] = read(),
  lookback = 5
): number {
  return entries
    .slice(0, lookback)
    .filter((entry) => entry.workout.movements.some((m) => m.exercise.name === exerciseName)).length
}

function dayKey(ts: number): string {
  const d = new Date(ts)
  return `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`
}

/**
 * Count consecutive calendar days (ending today, in local time) that have at
 * least one history entry. Returns 0 if today has no entry.
 */
export function getCurrentStreak(entries: HistoryEntry[] = read()): number {
  if (entries.length === 0) return 0
  const days = new Set(entries.map((e) => dayKey(e.createdAt)))
  let streak = 0
  const cursor = new Date()
  while (days.has(dayKey(cursor.getTime()))) {
    streak++
    cursor.setDate(cursor.getDate() - 1)
  }
  return streak
}

/**
 * Find the longest run of consecutive days in the history. Independent of
 * "today" — counts any run, past or current.
 */
export function getLongestStreak(entries: HistoryEntry[] = read()): number {
  if (entries.length === 0) return 0
  const days = new Set(entries.map((e) => dayKey(e.createdAt)))
  let longest = 0
  for (const day of days) {
    // Only start counting from the first day of a run (the previous day must
    // not be in the set), to avoid recounting the same run from each member.
    const [y, m, d] = day.split('-').map(Number)
    const prev = new Date(y, m, d - 1)
    if (days.has(dayKey(prev.getTime()))) continue
    let run = 1
    const cursor = new Date(y, m, d + 1)
    while (days.has(dayKey(cursor.getTime()))) {
      run++
      cursor.setDate(cursor.getDate() + 1)
    }
    if (run > longest) longest = run
  }
  return longest
}

/**
 * Counts of workouts per day for the last `days` calendar days (inclusive of
 * today, ending today). Returns an array of length `days`, oldest first.
 */
export function getDailyWorkoutCounts(
  entries: HistoryEntry[] = read(),
  days = 30
): { date: string; count: number }[] {
  const buckets = new Map<string, number>()
  for (const e of entries)
    buckets.set(dayKey(e.createdAt), (buckets.get(dayKey(e.createdAt)) ?? 0) + 1)
  const out: { date: string; count: number }[] = []
  const cursor = new Date()
  cursor.setDate(cursor.getDate() - (days - 1))
  for (let i = 0; i < days; i++) {
    out.push({ date: dayKey(cursor.getTime()), count: buckets.get(dayKey(cursor.getTime())) ?? 0 })
    cursor.setDate(cursor.getDate() + 1)
  }
  return out
}

/**
 * Serialize history to CSV (per-entry). Columns: date, type, focus, target,
 * movements, estimatedMinutes, seed.
 */
export function historyToCsv(entries: HistoryEntry[] = read()): string {
  const rows = [
    ['date', 'type', 'focus', 'target', 'movements', 'estimatedMinutes', 'seed'].join(','),
  ]
  for (const e of entries) {
    const date = new Date(e.createdAt).toISOString()
    const movements = e.workout.movements.length
    const estMin = Math.round(e.workout.estimatedTime / 60)
    const seed = (e.workout as { seed?: string }).seed ?? ''
    rows.push([date, e.type, e.focus, e.targetTime, movements, estMin, seed].join(','))
  }
  return rows.join('\n')
}
