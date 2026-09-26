import { CoreExercise, ExerciseType } from '@/types/coreActivation'
import { CORE_EXERCISES, MODALITY_CATEGORIES } from './coreActivationConstants'

/**
 * Simple seeded random number generator using mulberry32
 * Returns a deterministic random number between 0 and 1 based on seed
 */
function seededRandom(seed: number): () => number {
  let state = seed
  return function () {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Get a seed from a date string (YYYY-MM-DD)
 */
function getDateSeed(dateString: string): number {
  const parts = dateString.split('-')
  const year = parseInt(parts[0], 10)
  const month = parseInt(parts[1], 10)
  const day = parseInt(parts[2], 10)
  return year * 10000 + month * 100 + day
}

/**
 * Shuffle array using Fisher-Yates algorithm with seeded random
 */
function shuffleWithSeed<T>(array: T[], seed: number): T[] {
  const random = seededRandom(seed)
  const shuffled = [...array]

  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
  }

  return shuffled
}

/**
 * Generate daily core activation exercises
 * Uses date-based seeding for consistent selection throughout the day
 */
export function generateDailyCoreActivation(
  exerciseType: ExerciseType,
  dateString?: string
): CoreExercise[] {
  // Use provided date or today's date
  const date = dateString || localDateKey()
  const seed = getDateSeed(date)

  // Filter exercises by type and group by modality
  const exercisesByModality = MODALITY_CATEGORIES.map((modality) => ({
    modality,
    exercises: CORE_EXERCISES[modality].filter((ex) => ex.type === exerciseType),
  })).filter((group) => group.exercises.length > 0)

  // Shuffle modalities using date seed
  const shuffledModalities = shuffleWithSeed(exercisesByModality, seed)

  // Select 3 exercises from different modalities
  const selectedExercises: CoreExercise[] = []

  for (let i = 0; i < Math.min(3, shuffledModalities.length); i++) {
    const modalityGroup = shuffledModalities[i]
    // Shuffle exercises within this modality
    const shuffledExercises = shuffleWithSeed(modalityGroup.exercises, seed + i)
    selectedExercises.push(shuffledExercises[0])
  }

  return selectedExercises
}

/**
 * Generate random core activation exercises (for manual regeneration)
 */
export function generateRandomCoreActivation(exerciseType: ExerciseType): CoreExercise[] {
  // Use current timestamp as seed for true randomness
  const seed = Date.now()

  // Filter exercises by type and group by modality
  const exercisesByModality = MODALITY_CATEGORIES.map((modality) => ({
    modality,
    exercises: CORE_EXERCISES[modality].filter((ex) => ex.type === exerciseType),
  })).filter((group) => group.exercises.length > 0)

  // Shuffle modalities
  const shuffledModalities = shuffleWithSeed(exercisesByModality, seed)

  // Select 3 exercises from different modalities
  const selectedExercises: CoreExercise[] = []

  for (let i = 0; i < Math.min(3, shuffledModalities.length); i++) {
    const modalityGroup = shuffledModalities[i]
    // Shuffle exercises within this modality
    const shuffledExercises = shuffleWithSeed(modalityGroup.exercises, seed + i)
    selectedExercises.push(shuffledExercises[0])
  }

  return selectedExercises
}

export function localDateKey(now: Date = new Date()): string {
  const y = now.getFullYear()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}
