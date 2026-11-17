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
function filterExercisesForConfig(
  config: FilterFields,
  exercises: Exercise[] = EXERCISES,
  ignoreFocus = false
): Exercise[] {
  const banned = new Set(config.bannedNames ?? [])
  const injuries = config.injuryFlags ?? []
  return exercises.filter((ex) => {
    if (banned.has(ex.name)) return false
    if (!ignoreFocus && !ex.type.includes(config.focus)) return false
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

function filterWithSoftRelaxation(
  config: FilterFields,
  exercises: Exercise[] = EXERCISES,
  minCount = 1
): Exercise[] {
  const stages: { filter: FilterFields; ignoreFocus: boolean }[] = [
    { filter: config, ignoreFocus: false },
    { filter: { ...config, intensityTier: undefined }, ignoreFocus: false },
    { filter: { ...config, intensityTier: undefined }, ignoreFocus: true },
  ]
  let best: Exercise[] = []
  for (const { filter, ignoreFocus } of stages) {
    const pool = filterExercisesForConfig(filter, exercises, ignoreFocus)
    if (pool.length > best.length) best = pool
    if (pool.length >= minCount) return pool
  }
  return best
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
const KEEPS_UNITS_ON_SWAP: WorkoutType[] = ['chipper', 'ladder', 'deathby', 'everyx']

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
  } else if (targetType === 'totalreps' || targetType === 'chipper' || targetType === 'everyx') {
    modalityFilter = (ex) => ex.modality === 'reps' || ex.modality === 'calories'
  } else if (targetType === 'ladder') {
    modalityFilter = (ex) => ex.modality === 'reps'
  } else if (targetType === 'deathby') {
    modalityFilter = (ex) => ex.modality === 'reps' && ex.timePerStandardMeasure <= 5
  }

  const next = findSubstitute(config, existingNames, modalityFilter, rng)
  if (!next) return null

  let units: number
  if (targetType === '21-15-9') {
    units = 21
  } else if (targetType === 'totalreps' || KEEPS_UNITS_ON_SWAP.includes(targetType)) {
    units = currentMovements[index].units
  } else {
    units = rollUnits(next, rng)
  }

  return { exercise: next, units }
}

/** Shared closure state threaded into per-type generator functions. */
interface WorkoutCtx {
  rng: () => number
  favorites: Set<string>
  overload: number
  filterExercises: (exercises: Exercise[], minCount?: number) => Exercise[]
  locks: (WorkoutMovement | undefined)[]
  lockedNames: Set<string>
  lockedCount: number
  excludingLocked: (xs: Exercise[]) => Exercise[]
}

/**
 * Splice locked movements into their original indices, filling the remaining
 * slots with newly-generated movements in order.
 */
function rollUnits(exercise: Exercise, rng: () => number): number {
  const min = exercise.minUnits ?? 5
  const max = exercise.maxUnits ?? 20
  return Math.floor(rng() * (max - min + 1)) + min
}

function highestLockedIndex(locks: (WorkoutMovement | undefined)[]): number {
  return locks.reduce((highest, m, i) => (m ? i : highest), -1)
}

function spliceLockedIntoMovements(
  numExercises: number,
  locks: (WorkoutMovement | undefined)[],
  newMovements: WorkoutMovement[]
): WorkoutMovement[] {
  const movements: WorkoutMovement[] = []
  let nextNew = 0
  for (let i = 0; i < numExercises; i++) {
    const locked = locks[i]
    if (locked) movements.push(locked)
    else if (nextNew < newMovements.length) movements.push(newMovements[nextNew++])
  }
  return movements
}

/**
 * Resolve pin/lock data from the config for types that honor locks
 * (21-15-9, couplet, triplet). Returns empty structures for totalreps and emom.
 */
function resolveLocks(config: WorkoutGenConfig): {
  locks: (WorkoutMovement | undefined)[]
  lockedNames: Set<string>
  lockedCount: number
  excludingLocked: (xs: Exercise[]) => Exercise[]
} {
  const honorLocks =
    config.type === '21-15-9' || config.type === 'couplet' || config.type === 'triplet'
  const locks = honorLocks ? (config.lockedMovements ?? []) : []
  const lockedNames = new Set(
    locks.filter((m): m is WorkoutMovement => !!m).map((m) => m.exercise.name)
  )
  const lockedCount = lockedNames.size
  const excludingLocked = (xs: Exercise[]) => xs.filter((ex) => !lockedNames.has(ex.name))
  return { locks, lockedNames, lockedCount, excludingLocked }
}

export const MAX_ROUNDS = 25

/**
 * Iterative optimizer: tries round counts from 3 to maxRounds and adjusts
 * per-rep counts to best match `targetTime`. Locked rows (by index) are
 * never modified. Returns the (rounds, movements) pair that minimizes
 * |totalTime - targetTime|.
 */
function fitToTimeBudget(
  movements: WorkoutMovement[],
  locks: (WorkoutMovement | undefined)[],
  targetTime: number
): { rounds: number; movements: WorkoutMovement[] } {
  const timePerRound = movements.reduce(
    (total, m) => total + m.units * m.exercise.timePerStandardMeasure,
    0
  )
  const minPossibleTimePerRound = movements.reduce(
    (total, m) => total + (m.exercise.minUnits ?? 5) * m.exercise.timePerStandardMeasure,
    0
  )
  const minPossibleTotalTime = minPossibleTimePerRound * 3

  const maxRounds = Math.min(
    MAX_ROUNDS,
    Math.max(15, Math.ceil(targetTime / (minPossibleTimePerRound * 0.5)))
  )

  const minRounds = minPossibleTotalTime > targetTime ? 1 : 3
  let bestRounds = minRounds
  let bestMovements = movements
  let bestTimeDiff = Infinity

  for (let tryRounds = minRounds; tryRounds <= maxRounds; tryRounds++) {
    const targetTimePerRound = targetTime / tryRounds
    if (targetTimePerRound < minPossibleTimePerRound * 0.8) continue

    const scaleFactor = targetTimePerRound / timePerRound
    const clampedScaleFactor = Math.min(3.0, scaleFactor)

    const adjusted = movements.map((m, i) => {
      if (locks[i]) return m
      return {
        exercise: m.exercise,
        units: Math.max(
          m.exercise.minUnits ?? 5,
          Math.min(m.exercise.maxUnits ?? 25, Math.round(m.units * clampedScaleFactor))
        ),
      }
    })

    const secondsOf = (ms: WorkoutMovement[]) =>
      ms.reduce((total, m) => total + m.units * m.exercise.timePerStandardMeasure, 0)
    for (;;) {
      const excess = secondsOf(adjusted) * tryRounds - targetTime
      const trimmable = adjusted
        .map((m, i) => ({ m, i }))
        .filter(({ m, i }) => !locks[i] && m.units > (m.exercise.minUnits ?? 5))
        .sort((a, b) => b.m.units - a.m.units)[0]
      if (!trimmable) break
      if (excess <= (trimmable.m.exercise.timePerStandardMeasure * tryRounds) / 2) break
      adjusted[trimmable.i] = { exercise: trimmable.m.exercise, units: trimmable.m.units - 1 }
    }

    const adjustedTimePerRound = secondsOf(adjusted)
    const timeDiff = Math.abs(adjustedTimePerRound * tryRounds - targetTime)

    if (timeDiff < bestTimeDiff - targetTime * 0.03) {
      bestTimeDiff = timeDiff
      bestRounds = tryRounds
      bestMovements = adjusted
    }
  }

  // Fallback: if no good solution and target is very short, use minimum reps
  if (bestTimeDiff > targetTime * 0.5 && targetTime < minPossibleTotalTime) {
    const fallbackRounds = Math.min(
      maxRounds,
      Math.ceil(minPossibleTotalTime / minPossibleTimePerRound)
    )
    const fallbackMovements = movements.map((m, i) => {
      if (locks[i]) return m
      return { exercise: m.exercise, units: m.exercise.minUnits ?? 5 }
    })
    const fallbackTimePerRound = fallbackMovements.reduce(
      (total, m) => total + m.units * m.exercise.timePerStandardMeasure,
      0
    )
    if (Math.abs(fallbackTimePerRound * fallbackRounds - targetTime) < bestTimeDiff) {
      return { rounds: fallbackRounds, movements: fallbackMovements }
    }
  }

  return { rounds: bestRounds, movements: bestMovements }
}

/** Apply progressive overload to a rep count, clamped to the exercise's maxUnits. */
function applyOverload(units: number, ex: Exercise, overload: number): number {
  if (overload === 0) return units
  if (ex.modality === 'time') return units
  const ceiling = Math.max(units, ex.maxUnits ?? 25)
  const bump = Math.max(1, Math.round(units * overload))
  return Math.min(ceiling, units + bump)
}

/** Pick `count` exercises without replacement, honoring favorites (2× weight). */
function selectUniqueExercises(
  exercises: Exercise[],
  count: number,
  favorites: Set<string>,
  rng: () => number
): Exercise[] {
  const available = [...exercises]
  const selected: Exercise[] = []
  while (selected.length < count && available.length > 0) {
    const picked = pickWeighted(available, favorites, rng)
    if (!picked) break
    selected.push(picked)
  }
  return selected
}

function generateTwentyOneFifteenNine(
  _config: WorkoutGenConfig,
  ctx: WorkoutCtx
): GeneratedWorkout {
  const { rng, favorites, filterExercises, locks, lockedCount, excludingLocked } = ctx

  const availableExercises = excludingLocked(
    filterExercises(
      EXERCISES.filter((ex) => ex.modality === 'reps' && (ex.maxUnits ?? 20) >= 21),
      2 + lockedCount
    )
  )

  // Select 2-3 exercises for 21-15-9 format
  const numExercises = Math.min(
    Math.floor(rng() * 2) + 2, // 2-3 exercises
    availableExercises.length + lockedCount
  )
  const slotCount = Math.max(numExercises, highestLockedIndex(locks) + 1)

  const newExercises = selectUniqueExercises(
    availableExercises,
    Math.max(0, slotCount - lockedCount),
    favorites,
    rng
  )

  const newMovements: WorkoutMovement[] = newExercises.map((exercise) => ({
    exercise,
    units: 21,
  }))

  const movements = spliceLockedIntoMovements(slotCount, locks, newMovements)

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

function generateTotalReps(config: WorkoutGenConfig, ctx: WorkoutCtx): GeneratedWorkout {
  const { rng, favorites, filterExercises } = ctx

  const availableExercises = filterExercises(
    EXERCISES.filter((ex) => ex.modality === 'reps' || ex.modality === 'calories'),
    3
  )

  const numExercises = Math.min(
    Math.floor(rng() * 3) + 3, // 3-5 exercises
    availableExercises.length, // but no more than available
    Math.max(1, config.targetTime)
  )

  const selectedExercises = selectUniqueExercises(availableExercises, numExercises, favorites, rng)

  // For totalreps, targetTime is actually the total rep count, not time
  const totalRepsTarget = config.targetTime
  const baseRepsPerExercise = Math.floor(totalRepsTarget / selectedExercises.length)
  const remainingReps = totalRepsTarget % selectedExercises.length

  const movements: WorkoutMovement[] = selectedExercises.map((exercise, index) => ({
    exercise,
    // Add an extra rep to early exercises if there are remaining reps
    units: baseRepsPerExercise + (index < remainingReps ? 1 : 0),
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

function generateCoupletOrTriplet(config: WorkoutGenConfig, ctx: WorkoutCtx): GeneratedWorkout {
  const { rng, favorites, overload, filterExercises, locks, lockedCount, excludingLocked } = ctx

  // For couplet/triplet workouts - targetTime is in seconds
  const numExercises = config.type === 'couplet' ? 2 : 3
  const availableExercises = excludingLocked(filterExercises(EXERCISES, numExercises))

  const newExercises = selectUniqueExercises(
    availableExercises,
    Math.min(Math.max(0, numExercises - lockedCount), availableExercises.length),
    favorites,
    rng
  )

  // Locks go in at their original indices so user-pinned reps survive verbatim.
  const newMovements: WorkoutMovement[] = newExercises.map((exercise) => ({
    exercise,
    units: rollUnits(exercise, rng),
  }))
  let movements: WorkoutMovement[] = spliceLockedIntoMovements(numExercises, locks, newMovements)

  const best = fitToTimeBudget(movements, locks, config.targetTime)
  movements = best.movements
  let rounds = best.rounds

  const secondsPerRound = (ms: WorkoutMovement[]) =>
    ms.reduce((total, m) => total + m.units * m.exercise.timePerStandardMeasure, 0)

  const perRound = secondsPerRound(movements)
  while (Math.abs(perRound * (rounds + 1) - 240) < Math.abs(perRound * rounds - 240)) {
    if (perRound * rounds >= 240) break
    rounds++
  }

  if (overload > 0) {
    movements = movements.map((m, i) =>
      locks[i] ? m : { exercise: m.exercise, units: applyOverload(m.units, m.exercise, overload) }
    )
  }

  return {
    movements,
    rounds,
    estimatedTime: secondsPerRound(movements) * rounds,
  }
}

export function generateWorkout(config: WorkoutGenConfig): GeneratedWorkout {
  // Enforce minimum workout time of 4 minutes (240 seconds) for non-totalreps workouts
  if (config.type !== 'totalreps' && config.targetTime < 240) {
    config = { ...config, targetTime: 240 }
  }
  const rng = config.rng ?? Math.random
  const favorites = new Set(config.favoriteNames ?? [])
  const overload = config.overloadFactor ?? 0

  // Filter using the centralized rules (equipment + focus + intensity + injuries + bans).
  const filterExercises = (exercises: Exercise[], minCount = 1) =>
    filterWithSoftRelaxation(config, exercises, minCount)

  if (config.type === 'emom') {
    return generateEmom(config, filterExercises, (exercises, count) =>
      selectUniqueExercises(exercises, count, favorites, rng)
    )
  }

  // Pin/lock support: pre-fill any locked positions with their saved
  // movement, exclude their exercises from the pool so re-rolls don't
  // duplicate, and only generate the remaining slots. Honored for couplet/
  // triplet and 21-15-9. Ignored for totalreps and emom.
  const { locks, lockedNames, lockedCount, excludingLocked } = resolveLocks(config)

  const ctx: WorkoutCtx = {
    rng,
    favorites,
    overload,
    filterExercises,
    locks,
    lockedNames,
    lockedCount,
    excludingLocked,
  }

  if (config.type === '21-15-9') {
    return generateTwentyOneFifteenNine(config, ctx)
  }

  if (config.type === 'totalreps') {
    return generateTotalReps(config, ctx)
  }

  if (config.type === 'chipper') return generateChipper(config, ctx)
  if (config.type === 'ladder') return generateLadder(config, ctx)
  if (config.type === 'deathby') return generateDeathBy(config, ctx)
  if (config.type === 'everyx') return generateEveryX(config, ctx)

  return generateCoupletOrTriplet(config, ctx)
}

const EMPTY_WORKOUT: GeneratedWorkout = { movements: [], rounds: 1, estimatedTime: 0 }

const secondsOfWork = (movements: WorkoutMovement[]) =>
  movements.reduce((total, m) => total + m.units * m.exercise.timePerStandardMeasure, 0)

export function estimateSeconds(
  type: WorkoutType,
  workout: GeneratedWorkout,
  movements: WorkoutMovement[]
): number {
  const perRound = secondsOfWork(movements)
  if (type === '21-15-9') return Math.round((perRound * 45) / 21)
  if (type === 'totalreps') return perRound
  if (workout.scheme?.kind === 'ladder') {
    const secondsPerRep = movements.reduce((t, m) => t + m.exercise.timePerStandardMeasure, 0)
    return secondsPerRep * workout.scheme.rungs.reduce((a, b) => a + b, 0)
  }
  if (workout.scheme) return workout.estimatedTime
  return perRound * workout.rounds
}

const countsReps = (ex: Exercise) => ex.modality === 'reps' || ex.modality === 'calories'

function generateChipper(config: WorkoutGenConfig, ctx: WorkoutCtx): GeneratedWorkout {
  const { rng, favorites, filterExercises } = ctx
  const wanted =
    config.targetTime <= 360 ? 4 : config.targetTime <= 600 ? 5 : config.targetTime <= 900 ? 6 : 7
  const pool = filterExercises(EXERCISES.filter(countsReps), wanted)
  const selected = selectUniqueExercises(pool, Math.min(wanted, pool.length), favorites, rng)
  if (selected.length === 0) return EMPTY_WORKOUT

  const secondsEach = config.targetTime / selected.length
  const movements = selected.map((exercise) => ({
    exercise,
    units: Math.min(
      60,
      Math.max(5, Math.round(secondsEach / exercise.timePerStandardMeasure / 5) * 5)
    ),
  }))
  return { movements, rounds: 1, estimatedTime: secondsOfWork(movements) }
}

function generateLadder(config: WorkoutGenConfig, ctx: WorkoutCtx): GeneratedWorkout {
  const { rng, favorites, filterExercises } = ctx
  const pool = filterExercises(
    EXERCISES.filter((ex) => ex.modality === 'reps'),
    2
  )
  const selected = selectUniqueExercises(pool, Math.min(2, pool.length), favorites, rng)
  if (selected.length === 0) return EMPTY_WORKOUT

  const rolled = (['up', 'down', 'pyramid'] as const)[Math.floor(rng() * 3)]
  const shape = config.formatOptions?.ladderShape ?? rolled
  const secondsPerRep = selected.reduce((total, ex) => total + ex.timePerStandardMeasure, 0)
  const repsOfEach = config.targetTime / secondsPerRep
  const maxTop = shape === 'pyramid' ? 6 : 10

  let step = 1
  let top = 0
  for (; ; step++) {
    top =
      shape === 'pyramid'
        ? Math.round(Math.sqrt(repsOfEach / step))
        : Math.round((Math.sqrt(1 + (8 * repsOfEach) / step) - 1) / 2)
    if (top <= maxTop) break
  }
  top = Math.max(3, top)

  const up = Array.from({ length: top }, (_, i) => (i + 1) * step)
  const rungs =
    shape === 'up'
      ? up
      : shape === 'down'
        ? [...up].reverse()
        : [...up, ...up.slice(0, -1).reverse()]

  return {
    movements: selected.map((exercise) => ({ exercise, units: top * step })),
    rounds: rungs.length,
    estimatedTime: secondsPerRep * rungs.reduce((a, b) => a + b, 0),
    scheme: { kind: 'ladder', rungs },
  }
}

function generateDeathBy(config: WorkoutGenConfig, ctx: WorkoutCtx): GeneratedWorkout {
  const { rng, favorites, filterExercises } = ctx
  const pool = filterExercises(
    EXERCISES.filter((ex) => ex.modality === 'reps' && ex.timePerStandardMeasure <= 5),
    1
  )
  const [exercise] = selectUniqueExercises(pool, Math.min(1, pool.length), favorites, rng)
  if (!exercise) return EMPTY_WORKOUT

  const increment =
    config.formatOptions?.deathByIncrement ?? (exercise.timePerStandardMeasure <= 2 ? 2 : 1)
  const lastMinute = Math.max(1, Math.floor(60 / (exercise.timePerStandardMeasure * increment)))
  return {
    movements: [{ exercise, units: increment }],
    rounds: lastMinute,
    estimatedTime: lastMinute * 60,
    scheme: { kind: 'deathby', increment },
  }
}

function generateEveryX(config: WorkoutGenConfig, ctx: WorkoutCtx): GeneratedWorkout {
  const { rng, favorites, filterExercises } = ctx
  const total = config.targetTime
  const chosenMinutes = config.formatOptions?.everyXMinutes
  const intervalSeconds = chosenMinutes
    ? chosenMinutes * 60
    : total <= 720
      ? 120
      : total <= 900
        ? 180
        : total <= 1200
          ? 240
          : 300
  const rounds = Math.max(2, Math.floor(total / intervalSeconds))
  const wanted = intervalSeconds <= 120 ? 2 : 3

  const secondsEach = (intervalSeconds * 0.65) / wanted
  const pool = filterExercises(EXERCISES.filter(countsReps), wanted)
  const fitting = pool.filter((ex) => (ex.minUnits ?? 5) * ex.timePerStandardMeasure <= secondsEach)
  const candidates = fitting.length >= wanted ? fitting : pool
  const selected = selectUniqueExercises(
    candidates,
    Math.min(wanted, candidates.length),
    favorites,
    rng
  )
  if (selected.length === 0) return EMPTY_WORKOUT

  const movements = selected.map((exercise) => {
    const fits = Math.min(
      exercise.maxUnits ?? 25,
      Math.floor(secondsEach / exercise.timePerStandardMeasure)
    )
    return { exercise, units: Math.max(1, fits >= 10 ? Math.floor(fits / 5) * 5 : fits) }
  })
  return {
    movements,
    rounds,
    estimatedTime: rounds * intervalSeconds,
    scheme: { kind: 'everyx', intervalSeconds },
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
  filterExercises: (exercises: Exercise[], minCount?: number) => Exercise[],
  selectUniqueExercises: (exercises: Exercise[], count: number) => Exercise[]
): GeneratedWorkout {
  const mode: EmomMode = config.emomMode ?? 'single'
  const intervalMinutes = config.emomIntervalMinutes ?? 1
  const totalMinutes = config.emomTotalMinutes ?? 10
  const intervalSeconds = intervalMinutes * 60
  const rounds = Math.max(1, Math.floor(totalMinutes / intervalMinutes))

  // Only pick reps-based moves — calorie/time modalities don't fit the "do X then rest" loop cleanly.
  const movementsPerRound = mode === 'single' ? 1 : 2
  const pool = filterExercises(
    EXERCISES.filter((ex) => ex.modality === 'reps'),
    movementsPerRound
  )
  if (pool.length === 0) {
    return {
      movements: [],
      rounds,
      estimatedTime: 0,
      emom: { mode, intervalSeconds, totalMinutes, schedule: [] },
    }
  }
  const workBudget = intervalSeconds * 0.6
  const budgetPerMovement = mode === 'combo' ? workBudget / 2 : workBudget
  const fitting = pool.filter(
    (ex) => (ex.minUnits ?? 5) * ex.timePerStandardMeasure <= budgetPerMovement
  )
  const candidates = fitting.length >= movementsPerRound ? fitting : pool
  const selected = selectUniqueExercises(candidates, Math.min(movementsPerRound, candidates.length))

  const sizeUnits = (exercise: Exercise, budget: number): number => {
    const raw = Math.round(budget / exercise.timePerStandardMeasure)
    const min = exercise.minUnits ?? 5
    const max = exercise.maxUnits ?? 25
    const mostThatFit = Math.max(1, Math.floor(budget / exercise.timePerStandardMeasure))
    return Math.min(Math.max(min, Math.min(max, raw)), mostThatFit)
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
    totalMinutes: rounds * intervalMinutes,
    schedule,
  }

  return {
    movements: displayMovements,
    rounds,
    estimatedTime: rounds * intervalSeconds,
    emom,
  }
}
