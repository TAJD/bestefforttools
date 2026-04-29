import { EXERCISES } from './workoutConstants'

import {
  EmomMode,
  Exercise,
  GeneratedEmom,
  GeneratedWorkout,
  WorkoutGenConfig,
  WorkoutMovement,
  WorkoutType,
} from '../types/workouts'

type FilterFields = Pick<
  WorkoutGenConfig,
  'focus' | 'availableEquipment' | 'intensityTier' | 'injuryFlags' | 'bannedNames'
>

/**
 * Filter the exercise pool by a generator config (focus + equipment + optional
 * intensity tier, injury flags, banned names). Shared by `generateWorkout` and
 * `replaceMovement` so the eligibility rules stay in one place.
 */
export function filterExercisesForConfig(
  config: FilterFields,
  exercises: Exercise[] = EXERCISES
): Exercise[] {
  const banned = new Set(config.bannedNames ?? [])
  const injuries = config.injuryFlags ?? []
  return exercises.filter((ex) => {
    if (banned.has(ex.name)) return false
    if (!ex.type.includes(config.focus)) return false
    if (config.availableEquipment.length > 0) {
      const equipOk = ex.equipment
        ? Array.isArray(ex.equipment)
          ? ex.equipment.some((eq) => config.availableEquipment.includes(eq))
          : config.availableEquipment.includes(ex.equipment)
        : false
      if (!equipOk) return false
    }
    if (config.intensityTier && (ex.intensityTier ?? 'medium') !== config.intensityTier)
      return false
    if (injuries.length > 0 && ex.contraindications?.some((c) => injuries.includes(c))) return false
    return true
  })
}

/**
 * Weighted pick honoring favorites. Favorites get 2x weight; everything else
 * gets 1x. Mutates the input array (removes the picked exercise) for use in
 * uniqueness loops.
 */
function pickWeighted(
  pool: Exercise[],
  favorites: Set<string>,
  rng: () => number
): Exercise | null {
  if (pool.length === 0) return null
  const weights = pool.map((ex) => (favorites.has(ex.name) ? 2 : 1))
  const total = weights.reduce((a, b) => a + b, 0)
  let r = rng() * total
  for (let i = 0; i < pool.length; i++) {
    r -= weights[i]
    if (r <= 0) {
      const [picked] = pool.splice(i, 1)
      return picked
    }
  }
  return pool.pop() ?? null
}

/**
 * Find a substitute exercise that satisfies the same generator constraints,
 * excluding the original and any others passed in `excludeNames`. Returns null
 * if no eligible alternative exists. Used by both the per-row Replace button
 * and the live equipment-toggle substitution.
 */
export function findSubstitute(
  config: FilterFields,
  excludeNames: Iterable<string>,
  modalityFilter?: (ex: Exercise) => boolean,
  rng: () => number = Math.random
): Exercise | null {
  const exclude = new Set(excludeNames)
  let pool = filterExercisesForConfig(config).filter((ex) => !exclude.has(ex.name))
  if (modalityFilter) pool = pool.filter(modalityFilter)
  if (pool.length === 0) return null
  return pool[Math.floor(rng() * pool.length)]
}

/**
 * Pick a single replacement movement — same filter rules as generation, but
 * only one row swaps; the rest of the workout is preserved. Used by the
 * per-row "Replace" button. Returns null if no eligible alternative exists
 * (e.g. very narrow equipment + focus combination).
 *
 * Unit sizing follows the workout type: 21-15-9 keeps 21, totalreps keeps the
 * existing units (rep-count contract is preserved), couplet/triplet picks
 * random units in the new exercise's [minUnits, maxUnits] band. EMOM is not
 * supported (the schedule shape would need to be rebuilt — caller should hide
 * the Replace control in that mode).
 */
export function replaceMovement(
  config: WorkoutGenConfig,
  currentMovements: WorkoutMovement[],
  index: number,
  rng: () => number = Math.random
): WorkoutMovement | null {
  if (config.type === 'emom') return null
  if (index < 0 || index >= currentMovements.length) return null

  const existingNames = currentMovements.map((m) => m.exercise.name)
  const targetType: WorkoutType = config.type

  let modalityFilter: ((ex: Exercise) => boolean) | undefined
  if (targetType === '21-15-9') {
    modalityFilter = (ex) => ex.modality === 'reps' && (ex.maxUnits ?? 20) >= 21
  } else if (targetType === 'totalreps') {
    modalityFilter = (ex) => ex.modality === 'reps' || ex.modality === 'calories'
  }

  const next = findSubstitute(config, existingNames, modalityFilter, rng)
  if (!next) return null

  let units: number
  if (targetType === '21-15-9') {
    units = 21
  } else if (targetType === 'totalreps') {
    units = currentMovements[index].units // preserve rep-count contract
  } else {
    const min = next.minUnits ?? 5
    const max = next.maxUnits ?? 20
    units = Math.floor(rng() * (max - min) + min)
  }

  return { exercise: next, units }
}

export function generateWorkout(config: WorkoutGenConfig): GeneratedWorkout {
  // Enforce minimum workout time of 4 minutes (240 seconds) for non-totalreps workouts
  if (config.type !== 'totalreps' && config.targetTime < 240) {
    config = { ...config, targetTime: 240 }
  }
  const rng = config.rng ?? Math.random
  const favorites = new Set(config.favoriteNames ?? [])
  const overload = config.overloadFactor ?? 0
  const applyOverload = (units: number, ex: Exercise) => {
    if (overload === 0) return units
    if (ex.modality === 'time') return units
    const max = ex.maxUnits ?? 25
    const bumped = Math.round(units * (1 + overload))
    return Math.min(max, bumped)
  }
  const selectUniqueExercises = (exercises: Exercise[], count: number) => {
    const available = [...exercises]
    const selected: Exercise[] = []

    while (selected.length < count && available.length > 0) {
      const picked = pickWeighted(available, favorites, rng)
      if (!picked) break
      selected.push(picked)
    }

    return selected
  }

  // Filter using the centralized rules (equipment + focus + intensity + injuries + bans).
  const filterExercises = (exercises: Exercise[]) => filterExercisesForConfig(config, exercises)

  if (config.type === 'emom') {
    return generateEmom(config, filterExercises, selectUniqueExercises)
  }

  // Pin/lock support: pre-fill any locked positions with their saved
  // movement, exclude their exercises from the pool so re-rolls don't
  // duplicate, and only generate the remaining slots. Honored for couplet/
  // triplet and 21-15-9. Ignored for totalreps (rep redistribution would be
  // tricky) and emom (schedule shape coupling).
  const honorLocks =
    config.type === '21-15-9' || config.type === 'couplet' || config.type === 'triplet'
  const locks = honorLocks ? (config.lockedMovements ?? []) : []
  const lockedNames = new Set(
    locks.filter((m): m is WorkoutMovement => !!m).map((m) => m.exercise.name)
  )
  const lockedCount = lockedNames.size
  const excludingLocked = (xs: Exercise[]) => xs.filter((ex) => !lockedNames.has(ex.name))

  if (config.type === '21-15-9') {
    const availableExercises = excludingLocked(
      filterExercises(EXERCISES.filter((ex) => ex.modality === 'reps' && (ex.maxUnits || 20) >= 21))
    )

    // Select 2-3 exercises for 21-15-9 format
    const numExercises = Math.min(
      Math.floor(rng() * 2) + 2, // 2-3 exercises
      availableExercises.length + lockedCount
    )

    const newExercises = selectUniqueExercises(
      availableExercises,
      Math.max(0, numExercises - lockedCount)
    )

    const newMovements: WorkoutMovement[] = newExercises.map((exercise) => ({
      exercise,
      units: applyOverload(21, exercise), // Start with 21 reps per exercise (bumped if overload)
    }))

    // Splice locked movements into their original indices, fill remaining
    // slots with newly-generated movements in order.
    const movements: WorkoutMovement[] = []
    let nextNew = 0
    for (let i = 0; i < numExercises; i++) {
      const locked = locks[i]
      if (locked) movements.push(locked)
      else if (nextNew < newMovements.length) movements.push(newMovements[nextNew++])
    }

    // Calculate estimated time for all three rounds (21, 15, 9)
    const timePerRound21 = movements.reduce(
      (total, movement) => total + 21 * movement.exercise.timePerStandardMeasure,
      0
    )
    const timePerRound15 = movements.reduce(
      (total, movement) => total + 15 * movement.exercise.timePerStandardMeasure,
      0
    )
    const timePerRound9 = movements.reduce(
      (total, movement) => total + 9 * movement.exercise.timePerStandardMeasure,
      0
    )

    const estimatedTime = timePerRound21 + timePerRound15 + timePerRound9

    return {
      movements,
      rounds: 3, // Always 3 rounds for 21-15-9
      estimatedTime,
    }
  }

  if (config.type === 'totalreps') {
    const availableExercises = filterExercises(
      EXERCISES.filter((ex) => ex.modality === 'reps' || ex.modality === 'calories')
    )

    const numExercises = Math.min(
      Math.floor(rng() * 3) + 3, // 3-5 exercises
      availableExercises.length // but no more than available
    )

    const selectedExercises = selectUniqueExercises(availableExercises, numExercises)

    // For totalreps, targetTime is actually the total rep count, not time
    const totalRepsTarget = config.targetTime
    const baseRepsPerExercise = Math.floor(totalRepsTarget / selectedExercises.length)
    const remainingReps = totalRepsTarget % selectedExercises.length

    const movements: WorkoutMovement[] = selectedExercises.map((exercise, index) => ({
      exercise,
      // Add an extra rep to early exercises if there are remaining reps
      units: applyOverload(baseRepsPerExercise + (index < remainingReps ? 1 : 0), exercise),
    }))

    // Calculate estimated time
    const estimatedTime = movements.reduce(
      (total, movement) => total + movement.units * movement.exercise.timePerStandardMeasure,
      0
    )

    return {
      movements,
      rounds: 1, // Single round for total reps
      estimatedTime,
    }
  }

  // For couplet/triplet workouts - targetTime is in seconds
  const availableExercises = excludingLocked(filterExercises(EXERCISES))

  // Check if we have enough exercises
  if (availableExercises.length === 0 && lockedCount === 0) {
    console.warn('No exercises found for focus:', config.focus)
    availableExercises.push(...EXERCISES)
  }

  const numExercises = config.type === 'couplet' ? 2 : 3
  const newExercises = selectUniqueExercises(
    availableExercises,
    Math.min(Math.max(0, numExercises - lockedCount), availableExercises.length)
  )

  // Build random-units movements for the unlocked slots; insert locks at
  // their original indices so user-pinned reps survive verbatim.
  const newMovements: WorkoutMovement[] = newExercises.map((exercise) => ({
    exercise,
    units: applyOverload(
      Math.floor(
        rng() * ((exercise.maxUnits || 20) - (exercise.minUnits || 5)) + (exercise.minUnits || 5)
      ),
      exercise
    ),
  }))
  let movements: WorkoutMovement[] = []
  {
    let nextNew = 0
    for (let i = 0; i < numExercises; i++) {
      const locked = locks[i]
      if (locked) movements.push(locked)
      else if (nextNew < newMovements.length) movements.push(newMovements[nextNew++])
    }
  }

  // Calculate initial time per round
  let timePerRound = movements.reduce(
    (total, movement) => total + movement.units * movement.exercise.timePerStandardMeasure,
    0
  )

  // Calculate minimum possible time based on exercise constraints
  const minPossibleTimePerRound = movements.reduce(
    (total, movement) =>
      total + (movement.exercise.minUnits || 5) * movement.exercise.timePerStandardMeasure,
    0
  )
  const minPossibleTotalTime = minPossibleTimePerRound * 3 // minimum 3 rounds

  // Iterative optimization to hit target time
  let bestRounds = 3
  let bestMovements = movements
  let bestTimeDiff = Infinity

  // Determine round range based on target time and constraints
  const maxRounds = Math.min(
    25,
    Math.max(15, Math.ceil(config.targetTime / (minPossibleTimePerRound * 0.5)))
  )

  // Try different round counts and rep adjustments
  for (let tryRounds = 3; tryRounds <= maxRounds; tryRounds++) {
    const targetTimePerRound = config.targetTime / tryRounds

    // Skip if target time per round is impossible given minimum constraints
    if (targetTimePerRound < minPossibleTimePerRound * 0.8) {
      continue
    }

    const scaleFactor = targetTimePerRound / timePerRound

    // Prevent extreme scale factors that lead to poor results
    const clampedScaleFactor = Math.max(0.3, Math.min(3.0, scaleFactor))

    // Adjust reps to fit this round count — but never touch locked rows.
    // Their units are part of what the user pinned.
    const adjustedMovements = movements.map((movement, i) => {
      if (locks[i]) return movement
      return {
        exercise: movement.exercise,
        units: Math.max(
          movement.exercise.minUnits || 5,
          Math.min(
            movement.exercise.maxUnits || 25,
            Math.round(movement.units * clampedScaleFactor)
          )
        ),
      }
    })

    // Calculate time for this configuration
    const adjustedTimePerRound = adjustedMovements.reduce(
      (total, movement) => total + movement.units * movement.exercise.timePerStandardMeasure,
      0
    )

    const totalTime = adjustedTimePerRound * tryRounds
    const timeDiff = Math.abs(totalTime - config.targetTime)

    // Keep the best configuration
    if (timeDiff < bestTimeDiff) {
      bestTimeDiff = timeDiff
      bestRounds = tryRounds
      bestMovements = adjustedMovements
    }
  }

  // If no good solution found and target is very short, try with maximum rounds and minimum reps
  if (bestTimeDiff > config.targetTime * 0.5 && config.targetTime < minPossibleTotalTime) {
    const fallbackRounds = Math.min(
      maxRounds,
      Math.ceil(minPossibleTotalTime / minPossibleTimePerRound)
    )
    const fallbackMovements = movements.map((movement, i) => {
      if (locks[i]) return movement
      return {
        exercise: movement.exercise,
        units: movement.exercise.minUnits || 5,
      }
    })

    const fallbackTimePerRound = fallbackMovements.reduce(
      (total, movement) => total + movement.units * movement.exercise.timePerStandardMeasure,
      0
    )
    const fallbackTotalTime = fallbackTimePerRound * fallbackRounds
    const fallbackTimeDiff = Math.abs(fallbackTotalTime - config.targetTime)

    if (fallbackTimeDiff < bestTimeDiff) {
      bestRounds = fallbackRounds
      bestMovements = fallbackMovements
    }
  }

  // Use the best configuration found
  movements = bestMovements
  let rounds = bestRounds

  // Calculate final time
  timePerRound = movements.reduce(
    (total, movement) => total + movement.units * movement.exercise.timePerStandardMeasure,
    0
  )
  let estimatedTime = timePerRound * rounds

  // Final safety check: ensure couplet/triplet workouts meet 4-minute minimum
  if (estimatedTime < 240) {
    // Add an extra round to meet minimum time requirement
    const additionalRounds = Math.ceil((240 - estimatedTime) / timePerRound)
    rounds = rounds + additionalRounds
    estimatedTime = timePerRound * rounds
  }

  return {
    movements,
    rounds,
    estimatedTime,
  }
}

/**
 * EMOM generator. Sizes reps so each round takes ~60% of the interval,
 * leaving genuine rest. Supports:
 *   - single: one exercise, same every round
 *   - alternating: two exercises, one per round (A, B, A, B...)
 *   - combo: two exercises, both every round (A + B, A + B...)
 */
function generateEmom(
  config: WorkoutGenConfig,
  filterExercises: (exercises: Exercise[]) => Exercise[],
  selectUniqueExercises: (exercises: Exercise[], count: number) => Exercise[]
): GeneratedWorkout {
  const mode: EmomMode = config.emomMode ?? 'single'
  const intervalMinutes = config.emomIntervalMinutes ?? 1
  const totalMinutes = config.emomTotalMinutes ?? 10
  const intervalSeconds = intervalMinutes * 60
  const rounds = Math.max(1, Math.floor(totalMinutes / intervalMinutes))

  // Only pick reps-based moves — calorie/time modalities don't fit the "do X then rest" loop cleanly.
  const pool = filterExercises(EXERCISES.filter((ex) => ex.modality === 'reps'))
  if (pool.length === 0) {
    pool.push(...EXERCISES.filter((ex) => ex.modality === 'reps'))
  }

  const movementsPerRound = mode === 'single' ? 1 : 2
  const selected = selectUniqueExercises(pool, Math.min(movementsPerRound, pool.length))

  // Target: each round of work fills ~60% of the interval, leaving ~40% rest.
  const workBudget = intervalSeconds * 0.6

  const sizeUnits = (exercise: Exercise, budget: number): number => {
    const raw = Math.round(budget / exercise.timePerStandardMeasure)
    const min = exercise.minUnits ?? 5
    const max = exercise.maxUnits ?? 25
    return Math.max(min, Math.min(max, raw))
  }

  let schedule: WorkoutMovement[][]
  let displayMovements: WorkoutMovement[]

  if (mode === 'combo' && selected.length === 2) {
    // Both movements every round; split the work budget between them.
    const half = workBudget / 2
    const combo: WorkoutMovement[] = selected.map((exercise) => ({
      exercise,
      units: sizeUnits(exercise, half),
    }))
    schedule = Array.from({ length: rounds }, () => combo)
    displayMovements = combo
  } else if (mode === 'alternating' && selected.length === 2) {
    const [a, b] = selected
    const movA: WorkoutMovement = { exercise: a, units: sizeUnits(a, workBudget) }
    const movB: WorkoutMovement = { exercise: b, units: sizeUnits(b, workBudget) }
    schedule = Array.from({ length: rounds }, (_, i) => [i % 2 === 0 ? movA : movB])
    displayMovements = [movA, movB]
  } else {
    // Single (or fallback when the pool only yielded one exercise).
    const exercise = selected[0]
    const mov: WorkoutMovement = { exercise, units: sizeUnits(exercise, workBudget) }
    schedule = Array.from({ length: rounds }, () => [mov])
    displayMovements = [mov]
  }

  const emom: GeneratedEmom = {
    mode,
    intervalSeconds,
    totalMinutes,
    schedule,
  }

  return {
    movements: displayMovements,
    rounds,
    estimatedTime: rounds * intervalSeconds,
    emom,
  }
}
