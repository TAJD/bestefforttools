'use client'

import { canonicalExerciseName, WORKOUT_CONFIG } from '@/lib/workoutConstants'
import { ALL_STORAGE_KEYS, STORAGE_KEYS } from '@/lib/storageKeys'
import type {
  EmomMode,
  Equipment,
  FormatOptions,
  InjuryFlag,
  IntensityTier,
  WorkoutFocus,
  WorkoutType,
} from '@/types/workouts'

export interface UserProfile {
  heightCm?: number
  weightKg?: number
  ageYears?: number
  sex?: 'male' | 'female' | 'other' | 'prefer-not-to-say'
}

export interface UserGoals {
  sessionsPerWeek?: number
  monthlyVolumeMinutes?: number
  streakTargetDays?: number
}

export interface UserPrefs {
  version: 1
  favorites: string[]
  banned: string[]
  profile: UserProfile
  goals: UserGoals
  injuryFlags: InjuryFlag[]
  intensityTier?: IntensityTier
}

const KEY = STORAGE_KEYS.userPrefs

const DEFAULTS: UserPrefs = {
  version: 1,
  favorites: [],
  banned: [],
  profile: {},
  goals: {},
  injuryFlags: [],
}

function canonicalNames(names: unknown): string[] {
  if (!Array.isArray(names)) return []
  return [...new Set(names.map((name) => canonicalExerciseName(String(name))))]
}

function read(): UserPrefs {
  if (typeof window === 'undefined') return { ...DEFAULTS }
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return { ...DEFAULTS }
    const parsed = JSON.parse(raw) as Partial<UserPrefs>
    return {
      ...DEFAULTS,
      ...parsed,
      favorites: canonicalNames(parsed.favorites),
      banned: canonicalNames(parsed.banned),
      injuryFlags: Array.isArray(parsed.injuryFlags) ? parsed.injuryFlags : [],
      profile: parsed.profile ?? {},
      goals: parsed.goals ?? {},
    }
  } catch {
    return { ...DEFAULTS }
  }
}

function write(prefs: UserPrefs) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(prefs))
  } catch {
    // storage full / disabled — ignore
  }
}

export function loadPrefs(): UserPrefs {
  return read()
}

export function toggleFavorite(name: string): UserPrefs {
  const prefs = read()
  const has = prefs.favorites.includes(name)
  const favorites = has ? prefs.favorites.filter((n) => n !== name) : [...prefs.favorites, name]
  // Removing from banned if a movement is favorited.
  const banned = prefs.banned.filter((n) => n !== name)
  const next = { ...prefs, favorites, banned }
  write(next)
  return next
}

export function toggleBanned(name: string): UserPrefs {
  const prefs = read()
  const has = prefs.banned.includes(name)
  const banned = has ? prefs.banned.filter((n) => n !== name) : [...prefs.banned, name]
  const favorites = prefs.favorites.filter((n) => n !== name)
  const next = { ...prefs, banned, favorites }
  write(next)
  return next
}

export function setInjuryFlags(flags: InjuryFlag[]): UserPrefs {
  const prefs = read()
  const next = { ...prefs, injuryFlags: flags }
  write(next)
  return next
}

export function setIntensityTier(tier?: IntensityTier): UserPrefs {
  const prefs = read()
  const next = { ...prefs, intensityTier: tier }
  write(next)
  return next
}

export function setProfile(profile: UserProfile): UserPrefs {
  const prefs = read()
  const next = { ...prefs, profile }
  write(next)
  return next
}

export function setGoals(goals: UserGoals): UserPrefs {
  const prefs = read()
  const next = { ...prefs, goals }
  write(next)
  return next
}

export { ALL_STORAGE_KEYS }

export function resetEverything() {
  if (typeof window === 'undefined') return
  for (const key of ALL_STORAGE_KEYS) {
    try {
      window.localStorage.removeItem(key)
    } catch {
      // ignore
    }
  }
}

export interface GeneratorPrefs {
  focus: WorkoutFocus
  type: WorkoutType
  targetTime: number
  equipment: Equipment[]
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
  formatOptions?: FormatOptions
}

const oneOf =
  <T>(values: readonly { value: T }[]) =>
  (v: unknown): v is T =>
    values.some((o) => o.value === v)

const isFocus = oneOf(WORKOUT_CONFIG.focusOptions)
const isType = oneOf(WORKOUT_CONFIG.typeOptions)
const isEmomMode = oneOf(WORKOUT_CONFIG.emomModeOptions)
const isEquipment = oneOf(WORKOUT_CONFIG.equipmentOptions)
const isPositiveInt = (v: unknown): v is number =>
  typeof v === 'number' && Number.isInteger(v) && v > 0 && v <= 7200

const intIn = (v: unknown, min: number, max: number): v is number =>
  isPositiveInt(v) && v >= min && v <= max

function sanitizeFormatOptions(raw: unknown): FormatOptions {
  if (!raw || typeof raw !== 'object') return {}
  const r = raw as Record<string, unknown>
  return {
    ...(r.ladderShape === 'up' || r.ladderShape === 'down' || r.ladderShape === 'pyramid'
      ? { ladderShape: r.ladderShape }
      : {}),
    ...(intIn(r.deathByIncrement, 1, 3) ? { deathByIncrement: r.deathByIncrement } : {}),
    ...(intIn(r.everyXMinutes, 2, 5) ? { everyXMinutes: r.everyXMinutes } : {}),
  }
}

export function sanitizeGeneratorPrefs(raw: unknown, defaults: GeneratorPrefs): GeneratorPrefs {
  if (!raw || typeof raw !== 'object') return { ...defaults }
  const r = raw as Record<string, unknown>
  return {
    focus: isFocus(r.focus) ? r.focus : defaults.focus,
    type: isType(r.type) ? r.type : defaults.type,
    targetTime: isPositiveInt(r.targetTime) ? r.targetTime : defaults.targetTime,
    equipment:
      Array.isArray(r.equipment) && r.equipment.every(isEquipment)
        ? (r.equipment as Equipment[])
        : defaults.equipment,
    emomMode: isEmomMode(r.emomMode) ? r.emomMode : defaults.emomMode,
    emomInterval: isPositiveInt(r.emomInterval) ? r.emomInterval : defaults.emomInterval,
    emomTotal: isPositiveInt(r.emomTotal) ? r.emomTotal : defaults.emomTotal,
    formatOptions: sanitizeFormatOptions(r.formatOptions),
  }
}
