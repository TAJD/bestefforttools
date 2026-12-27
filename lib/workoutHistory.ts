'use client'

import type { GeneratedWorkout, WorkoutFocus, WorkoutMovement, WorkoutType } from '@/types/workouts'
import { canonicalExerciseName } from './workoutConstants'
import { STORAGE_KEYS } from './storageKeys'
import { subscribeToDayChange } from './dailyDateKey'

export const TOOL_LABEL = {
  'deck-of-cards': 'Deck of Cards',
  'hyrox-transition': 'HYROX Transition',
  'hyrox-generic': 'HYROX Generic',
  'hyrox-practice': 'HYROX WOD Practice',
  'kettlebell-complex': 'Kettlebell Complex',
  'core-activation': 'Core Activation',
  'hyrox-wod': 'Daily HYROX WOD',
  'kettlebell-wod': 'Daily Kettlebell Complex',
} as const

export type ToolId = keyof typeof TOOL_LABEL

/** A completed workout from any tool other than the Workout Generator. */
export interface ToolActivity {
  tool: ToolId
  title: string
  summary: string
  /** Same-site path back to the workout. */
  href: string
  /** Identifies the result, so it is only logged once. */
  key: string
}

export interface HistoryEntry {
  id: string
  createdAt: number
  favourite: boolean
  type: WorkoutType | 'hyrox-wod' | 'activity'
  /** Present when type === 'activity'. */
  activity?: ToolActivity
  focus: WorkoutFocus
  targetTime: number
  workout: GeneratedWorkout
  /** Per-movement RPE (1-10), parallel to workout.movements. Filled post-session. */
  rpePerMovement?: (number | undefined)[]
  /** Workout-level RPE — auto-derived from rpePerMovement weighted by per-movement work time. */
  workoutRpe?: number
  source?: 'hyrox-wod'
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
  const key = isoDay(ts)
  days[key] = (days[key] ?? 0) + 1
  writeActivity(days)
  write(entries.map((e) => (e.id === id ? { ...e, completedAt: ts } : e)))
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
  if (entry.activity !== undefined && entry.type !== 'activity') return false
  if (entry.type === 'activity') return isValidActivity(entry.activity)
  if (entry.type === 'hyrox-wod' || entry.source === 'hyrox-wod') return true
  return entry.workout.movements.every(isValidMovement)
}

function isValidActivity(a: unknown): boolean {
  if (!a || typeof a !== 'object') return false
  const activity = a as Record<keyof ToolActivity, unknown>
  return (
    (['tool', 'title', 'summary', 'href', 'key'] as const).every(
      (field) => typeof activity[field] === 'string'
    ) &&
    Object.hasOwn(TOOL_LABEL, activity.tool as string) &&
    isSameSitePath(activity.href as string)
  )
}

function isSameSitePath(href: string): boolean {
  return /^\/(?!\/)/.test(href) && !/[\u0000-\u001f\\]/.test(href)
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
    window.dispatchEvent(new Event(CHANGE_EVENT))
  } catch {
    // storage full — drop silently
  }
}

const CHANGE_EVENT = 'ironvolume:history'

export function subscribeHistory(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange)
  window.addEventListener('storage', onChange)
  return () => {
    window.removeEventListener(CHANGE_EVENT, onChange)
    window.removeEventListener('storage', onChange)
  }
}

export function subscribeHistoryAndDay(onChange: () => void): () => void {
  const unsubscribeHistory = subscribeHistory(onChange)
  const unsubscribeDay = subscribeToDayChange(onChange)
  return () => {
    unsubscribeHistory()
    unsubscribeDay()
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
  const others = existing
    .filter((e) => !e.favourite)
    .sort((a, b) => Number(!!b.completedAt) - Number(!!a.completedAt) || b.createdAt - a.createdAt)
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
    .filter((entry) => entry.workout.movements.length > 0)
    .slice(0, lookback)
    .filter((entry) => entry.workout.movements.some((m) => m.exercise.name === exerciseName)).length
}

export function entryActivity(entry: HistoryEntry): ToolActivity | null {
  if (entry.activity) return entry.activity
  if (entry.source !== 'hyrox-wod' && entry.type !== 'hyrox-wod') return null
  return {
    tool: 'hyrox-wod',
    title: 'HYROX WOD of the day',
    summary: entry.hyroxDateKey ?? '',
    href: entry.hyroxDateKey ? `/hyrox-wod/${entry.hyroxDateKey}` : '/hyrox-wod',
    key: `hyrox-wod:${entry.hyroxDateKey}`,
  }
}

export function hasLoggedActivity(key: string, entries: HistoryEntry[] = read()): boolean {
  return entries.some((e) => entryActivity(e)?.key === key)
}

export function hasLoggedToday(tool: ToolId, entries: HistoryEntry[] = read()): boolean {
  const today = isoDay(Date.now())
  return entries.some((e) => entryActivity(e)?.tool === tool && isoDay(e.createdAt) === today)
}

/** Key for one generated result; the same result can be logged again on another day. */
export function resultKey(tool: ToolId, result: string): string {
  return `${tool}:${isoDay(Date.now())}:${result}`
}

/** Records a completed workout from a non-generator tool. Null when already logged. */
export function logActivity(activity: ToolActivity, minutes: number): HistoryEntry | null {
  if (hasLoggedActivity(activity.key)) return null
  const saved = saveHistoryEntry({
    type: 'activity',
    focus: 'total',
    targetTime: minutes,
    workout: { movements: [], rounds: 1, estimatedTime: minutes * 60 },
    activity,
  })
  markEntryCompleted(saved.id)
  return saved
}

function dayKey(ts: number): string {
  return isoDay(ts)
}

/**
 * Count consecutive active calendar days in local time. A day isn't missed until
 * it is over, so a run that reaches yesterday still counts.
 */
export function getCurrentStreak(source: HistoryEntry[] | ActivityDays = readActivity()): number {
  const days = new Set(toDayCounts(source).keys())
  if (days.size === 0) return 0
  let streak = 0
  const cursor = new Date()
  if (!days.has(dayKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1)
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
    rows.push(
      [date, e.activity?.tool ?? e.type, e.focus, e.targetTime, movements, estMin, seed].join(',')
    )
  }
  return rows.join('\n')
}
