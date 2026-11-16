'use client'

import type { GeneratedWorkout, WorkoutFocus, WorkoutMovement, WorkoutType } from '@/types/workouts'
import { canonicalExerciseName } from './workoutConstants'
import { STORAGE_KEYS } from './storageKeys'

export interface HistoryEntry {
  id: string
  createdAt: number
  favourite: boolean
  type: WorkoutType | 'hyrox-wod'
  focus: WorkoutFocus
  targetTime: number
  workout: GeneratedWorkout
  /** Per-movement RPE (1-10), parallel to workout.movements. Filled post-session. */
  rpePerMovement?: (number | undefined)[]
  /** Workout-level RPE — auto-derived from rpePerMovement weighted by per-movement work time. */
  workoutRpe?: number
  /** Set when this entry was logged from the daily HYROX WOD rather than the generator. */
  source?: 'hyrox-wod'
  /** Present when source === 'hyrox-wod': the dateKey, doubling as the permalink to /hyrox-wod/<dateKey>. */
  hyroxDateKey?: string
  completedAt?: number
}

export type ActivityDays = Record<string, number>

const KEY = STORAGE_KEYS.workoutHistory
const MAX_ENTRIES = 25
const ACTIVITY_KEY = STORAGE_KEYS.activityDays

interface ActivityDaysV1 {
  version: 1
  days: ActivityDays
}

function isoDay(ts: number): string {
  const d = new Date(ts)
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

function writeActivity(days: ActivityDays) {
  try {
    const envelope: ActivityDaysV1 = { version: 1, days }
    window.localStorage.setItem(ACTIVITY_KEY, JSON.stringify(envelope))
  } catch {
    return
  }
}

function readActivity(): ActivityDays {
  if (typeof window === 'undefined') return {}
  try {
    const raw = window.localStorage.getItem(ACTIVITY_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<ActivityDaysV1>
      if (parsed?.version === 1 && parsed.days && typeof parsed.days === 'object') {
        return Object.fromEntries(
          Object.entries(parsed.days).filter(
            ([k, v]) => /^\d{4}-\d{2}-\d{2}$/.test(k) && typeof v === 'number' && v > 0
          )
        )
      }
    }
  } catch {
    return {}
  }
  const migrated: ActivityDays = {}
  for (const e of read()) migrated[isoDay(e.createdAt)] = (migrated[isoDay(e.createdAt)] ?? 0) + 1
  writeActivity(migrated)
  return migrated
}

export function loadActivityDays(): ActivityDays {
  return readActivity()
}

export function recordSession(ts: number = Date.now()): void {
  const days = readActivity()
  const key = isoDay(ts)
  days[key] = (days[key] ?? 0) + 1
  writeActivity(days)
}

export function markEntryCompleted(
  id: string,
  ts: number = Date.now(),
  opts: { repeat?: boolean } = {}
): boolean {
  const days = readActivity()
  const entries = read()
  const entry = entries.find((e) => e.id === id)
  if (!entry || (entry.completedAt && !opts.repeat)) return false
  write(entries.map((e) => (e.id === id ? { ...e, completedAt: ts } : e)))
  const key = isoDay(ts)
  days[key] = (days[key] ?? 0) + 1
  writeActivity(days)
  return true
}

export function getTotalSessions(days: ActivityDays = readActivity()): number {
  return Object.values(days).reduce((a, b) => a + b, 0)
}

function toDayCounts(source: HistoryEntry[] | ActivityDays): Map<string, number> {
  const out = new Map<string, number>()
  if (Array.isArray(source)) {
    for (const e of source) out.set(dayKey(e.createdAt), (out.get(dayKey(e.createdAt)) ?? 0) + 1)
    return out
  }
  for (const [iso, count] of Object.entries(source)) {
    const [y, m, d] = iso.split('-').map(Number)
    out.set(dayKey(new Date(y, m - 1, d).getTime()), count)
  }
  return out
}

function read(): HistoryEntry[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    return Array.isArray(parsed) ? parsed.filter(isValidEntry).map(withCanonicalNames) : []
  } catch {
    return []
  }
}

function withCanonicalNames(entry: HistoryEntry): HistoryEntry {
  if (entry.type === 'hyrox-wod' || entry.source === 'hyrox-wod') return entry
  return {
    ...entry,
    workout: {
      ...entry.workout,
      movements: entry.workout.movements.map((movement) => ({
        ...movement,
        exercise: { ...movement.exercise, name: canonicalExerciseName(movement.exercise.name) },
      })),
    },
  }
}

function isValidEntry(e: unknown): e is HistoryEntry {
  if (!e || typeof e !== 'object') return false
  const entry = e as Partial<HistoryEntry>
  if (
    typeof entry.id !== 'string' ||
    typeof entry.createdAt !== 'number' ||
    !entry.workout ||
    !Array.isArray(entry.workout.movements)
  ) {
    return false
  }
  if (entry.type === 'hyrox-wod' || entry.source === 'hyrox-wod') return true
  return entry.workout.movements.every(isValidMovement)
}

function isValidMovement(m: unknown): boolean {
  if (!m || typeof m !== 'object') return false
  const movement = m as { exercise?: { name?: unknown }; units?: unknown }
  return (
    typeof movement.exercise?.name === 'string' &&
    typeof movement.units === 'number' &&
    Number.isFinite(movement.units)
  )
}

function countCompletedSessions(days: ActivityDays, entries: HistoryEntry[]) {
  for (const e of entries) {
    if (typeof e.completedAt !== 'number') continue
    const key = isoDay(e.completedAt)
    days[key] = (days[key] ?? 0) + 1
  }
  writeActivity(days)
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
  readActivity()
  const existing = read()
  // Keep all favourites + newest non-favourites up to MAX_ENTRIES total.
  const favourites = existing.filter((e) => e.favourite)
  const others = existing.filter((e) => !e.favourite)
  const room = Math.max(0, MAX_ENTRIES - favourites.length - 1)
  write(
    [newEntry, ...favourites, ...others.slice(0, room)].sort((a, b) => b.createdAt - a.createdAt)
  )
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

function computeWorkoutRpe(
  movements: WorkoutMovement[],
  rpePerMovement: (number | undefined)[]
): number | undefined {
  let totalWork = 0
  let weightedRpeSum = 0
  let any = false
  for (let i = 0; i < movements.length; i++) {
    const rpe = rpePerMovement[i]
    if (typeof rpe !== 'number') continue
    any = true
    const work = movements[i].units * movements[i].exercise.timePerStandardMeasure
    totalWork += work
    weightedRpeSum += rpe * work
  }
  return any && totalWork > 0 ? Math.round((weightedRpeSum / totalWork) * 10) / 10 : undefined
}

export function updateEntryMovements(
  id: string,
  movements: WorkoutMovement[],
  estimatedTime: number
): HistoryEntry[] {
  const entries = read().map((e) => {
    if (e.id !== id) return e
    const rpePerMovement = e.rpePerMovement
      ? movements.map((m, i) =>
          e.workout.movements[i]?.exercise.name === m.exercise.name
            ? e.rpePerMovement![i]
            : undefined
        )
      : undefined
    return {
      ...e,
      workout: { ...e.workout, movements, estimatedTime },
      rpePerMovement,
      workoutRpe: rpePerMovement ? computeWorkoutRpe(movements, rpePerMovement) : e.workoutRpe,
    }
  })
  write(entries)
  return entries
}

/**
 * Save RPE values (per-movement, plus a derived workout-level RPE) onto an
 * existing history entry. No-op if the id isn't found. Returns the updated list.
 */
export function setEntryRpe(id: string, rpePerMovement: (number | undefined)[]): HistoryEntry[] {
  const entries = read().map((e) => {
    if (e.id !== id) return e
    const workoutRpe = computeWorkoutRpe(e.workout.movements, rpePerMovement)
    return { ...e, rpePerMovement, workoutRpe }
  })
  write(entries)
  markEntryCompleted(id)
  return read()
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

/** Whether the daily HYROX WOD for `dateKey` has already been logged. */
export function hasLoggedHyroxWod(dateKey: string, entries: HistoryEntry[] = read()): boolean {
  return entries.some((e) => e.source === 'hyrox-wod' && e.hyroxDateKey === dateKey)
}

function dayKey(ts: number): string {
  return isoDay(ts)
}

/**
 * Count consecutive calendar days (ending today, in local time) that have at
 * least one history entry. Returns 0 if today has no entry.
 */
export function getCurrentStreak(source: HistoryEntry[] | ActivityDays = readActivity()): number {
  const days = new Set(toDayCounts(source).keys())
  if (days.size === 0) return 0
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
export function getLongestStreak(source: HistoryEntry[] | ActivityDays = readActivity()): number {
  const days = new Set(toDayCounts(source).keys())
  if (days.size === 0) return 0
  let longest = 0
  for (const day of days) {
    // Only start counting from the first day of a run (the previous day must
    // not be in the set), to avoid recounting the same run from each member.
    const [y, m, d] = day.split('-').map(Number)
    const prev = new Date(y, m - 1, d - 1)
    if (days.has(dayKey(prev.getTime()))) continue
    let run = 1
    const cursor = new Date(y, m - 1, d + 1)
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
  source: HistoryEntry[] | ActivityDays = readActivity(),
  days = 30
): { date: string; count: number }[] {
  const buckets = toDayCounts(source)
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
 * Serialize history to a portable JSON envelope. The envelope is versioned so
 * we can evolve the schema without breaking older exports.
 */
export interface HistoryExportV1 {
  version: 1
  exportedAt: string
  entries: HistoryEntry[]
}

export function historyToJson(entries: HistoryEntry[] = read()): string {
  const envelope: HistoryExportV1 = {
    version: 1,
    exportedAt: new Date().toISOString(),
    entries,
  }
  return JSON.stringify(envelope, null, 2)
}

export type ImportMode = 'merge' | 'replace'
export interface ImportResult {
  imported: number
  skipped: number
  total: number
}

/**
 * Validate and import a JSON export. `merge` dedupes by id; `replace` wipes
 * and writes the imported entries verbatim (capped at MAX_ENTRIES).
 */
export function importHistoryFromJson(json: string, mode: ImportMode = 'merge'): ImportResult {
  let parsed: unknown
  try {
    parsed = JSON.parse(json)
  } catch {
    throw new Error('Invalid JSON')
  }
  const envelope = parsed as Partial<HistoryExportV1>
  if (!envelope || envelope.version !== 1 || !Array.isArray(envelope.entries)) {
    throw new Error('Unrecognized export format (expected version: 1)')
  }
  const incoming = envelope.entries.filter(isValidEntry)

  const rejected = envelope.entries.length - incoming.length
  const days = readActivity()
  const existing = read()
  const seen = new Set(existing.map((e) => e.id))

  if (mode === 'replace') {
    const trimmed = [...incoming].sort((a, b) => b.createdAt - a.createdAt).slice(0, MAX_ENTRIES)
    write(trimmed)
    countCompletedSessions(
      days,
      trimmed.filter((e) => !seen.has(e.id))
    )
    return {
      imported: trimmed.length,
      skipped: rejected + incoming.length - trimmed.length,
      total: trimmed.length,
    }
  }

  // merge
  const added = new Set<string>()
  const merged = [...existing]
  for (const entry of incoming) {
    if (seen.has(entry.id)) continue
    seen.add(entry.id)
    added.add(entry.id)
    merged.push(entry)
  }
  // Trim using the same favorite-preserving rules as saveHistoryEntry.
  const sorted = merged.sort((a, b) => b.createdAt - a.createdAt)
  const favourites = sorted.filter((e) => e.favourite)
  const others = sorted.filter((e) => !e.favourite)
  const trimmedOthers = others.slice(0, Math.max(0, MAX_ENTRIES - favourites.length))
  const kept = [...favourites, ...trimmedOthers].sort((a, b) => b.createdAt - a.createdAt)
  write(kept)
  const keptNew = kept.filter((e) => added.has(e.id))
  countCompletedSessions(days, keptNew)
  return {
    imported: keptNew.length,
    skipped: envelope.entries.length - keptNew.length,
    total: kept.length,
  }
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
