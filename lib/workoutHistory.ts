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
