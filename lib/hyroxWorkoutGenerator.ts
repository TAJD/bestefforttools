import { HyroxExercise, DimensionedExercise, TimeBox, HyroxWorkout } from '../types/hyrox'

import { HYROX_EXERCISES, RACE_ORDERED_STATIONS, RUNNING_EXERCISE } from './hyroxExerciseData'
import { fisherYatesShuffle } from './utils'
import { solveWithGeneticAlgorithm } from './geneticAlgorithm'

export class WorkoutValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'WorkoutValidationError'
  }
}

function roundToDecimal(value: number, decimals: number = 1): number {
  const factor = Math.pow(10, decimals)
  return Math.round(value * factor) / factor
}

function indexOfExerciseInRaceOrder(id: number): number {
  const i = RACE_ORDERED_STATIONS.findIndex((ex) => ex.id === id)
  if (i === -1) {
    throw new WorkoutValidationError(`Exercise with id ${id} not found`)
  }
  return i
}

/**
 * Previous exercise in race order, wrapping circularly.
 */
function raceOrderTrio(primaryId: number): HyroxExercise[] {
  const i = indexOfExerciseInRaceOrder(primaryId)
  const start = Math.min(Math.max(i - 1, 0), RACE_ORDERED_STATIONS.length - 3)
  return RACE_ORDERED_STATIONS.slice(start, start + 3)
}

function getPreviousExercise(currentExerciseId: number): HyroxExercise {
  const i = indexOfExerciseInRaceOrder(currentExerciseId)
  return RACE_ORDERED_STATIONS[
    (i - 1 + RACE_ORDERED_STATIONS.length) % RACE_ORDERED_STATIONS.length
  ]
}

/**
 * Next exercise in race order, wrapping circularly.
 */
function getNextExercise(currentExerciseId: number): HyroxExercise {
  const i = indexOfExerciseInRaceOrder(currentExerciseId)
  return RACE_ORDERED_STATIONS[(i + 1) % RACE_ORDERED_STATIONS.length]
}

/**
 * Pick two random non-primary exercises that are NOT the true race-order
 * neighbors of the primary. Used when strict transitions are disabled.
 */
function pickRandomTransitionPair(
  primaryId: number,
  rng: () => number
): [HyroxExercise, HyroxExercise] {
  const trueNext = getNextExercise(primaryId)
  const truePrev = getPreviousExercise(primaryId)
  const excluded = new Set([primaryId, trueNext.id, truePrev.id])

  const pool = HYROX_EXERCISES.filter((ex) => !excluded.has(ex.id))
  if (pool.length < 2) {
    throw new WorkoutValidationError('Not enough exercises available for random transitions')
  }

  const shuffled = fisherYatesShuffle(pool, rng)
  return [shuffled[0], shuffled[1]]
}

function selectRandomExercises(
  exercises: HyroxExercise[],
  selectedExerciseId: number,
  count: number,
  rng: () => number
): HyroxExercise[] {
  if (!exercises || exercises.length === 0) {
    throw new WorkoutValidationError('No exercises provided for selection')
  }
  if (count <= 0) {
    throw new WorkoutValidationError('Exercise count must be greater than 0')
  }

  const availableExercises =
    selectedExerciseId === -1 ? exercises : exercises.filter((ex) => ex.id !== selectedExerciseId)

  if (availableExercises.length === 0) {
    throw new WorkoutValidationError('No available exercises after filtering')
  }

  const actualCount = Math.min(count, availableExercises.length)
  return fisherYatesShuffle(availableExercises, rng).slice(0, actualCount)
}

function timePerDistance(exercise: HyroxExercise): number {
  return exercise.timePerStandardMeasure / exercise.standardMeasure
}

function generateRestPeriod(rng: () => number): number {
  const minRest = 30
  const maxRest = 120
  const increment = 15
  const steps = (maxRest - minRest) / increment
  return minRest + Math.floor(rng() * (steps + 1)) * increment
}

function dimensionWorkout(exercise: HyroxExercise, multiplier: number): DimensionedExercise {
  return {
    name: exercise.name,
    amountPerRound: roundAmount(multiplier * exercise.standardMeasure, exercise.unit),
    unit: exercise.unit,
  }
}

function roundAmount(amount: number, unit: HyroxExercise['unit']): number {
  return unit === 'rep' ? Math.round(amount) : Math.round(amount * 2) / 2
}

function validateGenericWorkoutParams(
  selectedTimeBox: TimeBox | null | undefined,
  exerciseCount: number,
  availableExercises: HyroxExercise[] | null | undefined
): void {
  if (!selectedTimeBox) {
    throw new WorkoutValidationError('Time box is required')
  }
  if (selectedTimeBox.value <= 0) {
    throw new WorkoutValidationError('Time box value must be positive')
  }
  if (exerciseCount <= 0) {
    throw new WorkoutValidationError('Exercise count must be greater than 0')
  }
  if (!availableExercises || availableExercises.length === 0) {
    throw new WorkoutValidationError('At least one exercise must be available')
  }
}

export function generateHyroxGenericWorkout(
  selectedTimeBox: TimeBox,
  exerciseCount: number,
  availableExercises: HyroxExercise[],
  running: boolean,
  rng: () => number = Math.random
): HyroxWorkout {
  validateGenericWorkoutParams(selectedTimeBox, exerciseCount, availableExercises)

  const restPeriodRound = generateRestPeriod(rng)
  // If the caller asked for running, exclude it from the selectable pool so we
  // don't end up with Running listed twice.
  const pool = running
    ? availableExercises.filter((ex) => ex.id !== RUNNING_EXERCISE.id)
    : availableExercises
  const selectedExercises = selectRandomExercises(pool, -1, exerciseCount, rng)
  const workoutExercises = running ? [...selectedExercises, RUNNING_EXERCISE] : selectedExercises

  // Target time includes rest — pass rest as fixed seconds per round so the GA
  // optimizes against the true total.
  const optimalSolution = solveWithGeneticAlgorithm(
    workoutExercises,
    selectedTimeBox.value,
    restPeriodRound,
    selectedTimeBox.max_rounds,
    { rng }
  )

  const dimensionedExercises = workoutExercises.map((ex, i) =>
    dimensionWorkout(ex, optimalSolution.multipliers[i])
  )

  const totalWithRestSeconds = optimalSolution.totalTime
  const totalRestSeconds = restPeriodRound * optimalSolution.rounds
  const totalExerciseSeconds = totalWithRestSeconds - totalRestSeconds

  return {
    totalTimeRound: roundToDecimal(totalExerciseSeconds / 60),
    exercises: dimensionedExercises,
    rounds: optimalSolution.rounds,
    restPeriodSeconds: restPeriodRound,
    totalTimeWithRest: roundToDecimal(totalWithRestSeconds / 60),
  }
}

function validateTransitionWorkoutParams(
  selectedTimeBox: TimeBox | null | undefined,
  selectedHyroxExercise: HyroxExercise | null | undefined,
  percentageRaceDistance: number
): void {
  if (!selectedTimeBox) {
    throw new WorkoutValidationError('Time box is required')
  }
  if (selectedTimeBox.value <= 0) {
    throw new WorkoutValidationError('Time box value must be positive')
  }
  if (!selectedHyroxExercise) {
    throw new WorkoutValidationError('HYROX exercise is required')
  }
  if (percentageRaceDistance <= 0 || percentageRaceDistance > 1.5) {
    throw new WorkoutValidationError(
      'Race distance percentage must be between 0 (exclusive) and 1.5 (150%)'
    )
  }
}

export interface GenerateHyroxTransitionWorkoutOptions {
  selectedTimeBox: TimeBox
  selectedHyroxExercise: HyroxExercise
  percentageRaceDistance: number
  running: boolean
  strictTransitions?: boolean
  rng?: () => number
}

export function generateHyroxTransitionWorkout(
  opts: GenerateHyroxTransitionWorkoutOptions
): HyroxWorkout {
  const {
    selectedTimeBox,
    selectedHyroxExercise,
    percentageRaceDistance,
    running,
    strictTransitions = true,
    rng = Math.random,
  } = opts
  validateTransitionWorkoutParams(selectedTimeBox, selectedHyroxExercise, percentageRaceDistance)

  const restPeriodRound = generateRestPeriod(rng)

  const primaryExerciseTimePerRound =
    timePerDistance(selectedHyroxExercise) *
    selectedHyroxExercise.competitionDistance *
    percentageRaceDistance

  const stations = strictTransitions
    ? raceOrderTrio(selectedHyroxExercise.id)
    : [selectedHyroxExercise, ...pickRandomTransitionPair(selectedHyroxExercise.id, rng)]
  const supportingStations = stations.filter((ex) => ex.id !== selectedHyroxExercise.id)

  const runMultiplier =
    (RUNNING_EXERCISE.competitionDistance * percentageRaceDistance) /
    RUNNING_EXERCISE.standardMeasure
  const runSecondsPerRound = running
    ? stations.length *
      timePerDistance(RUNNING_EXERCISE) *
      RUNNING_EXERCISE.competitionDistance *
      percentageRaceDistance
    : 0

  // Fixed per-round seconds = rest + primary station + any runs between stations.
  const fixedSecondsPerRound = restPeriodRound + primaryExerciseTimePerRound + runSecondsPerRound

  const optimalSolution = solveWithGeneticAlgorithm(
    supportingStations,
    selectedTimeBox.value,
    fixedSecondsPerRound,
    selectedTimeBox.max_rounds,
    { rng }
  )

  const primaryExercise = dimensionWorkout(
    selectedHyroxExercise,
    (selectedHyroxExercise.competitionDistance * percentageRaceDistance) /
      selectedHyroxExercise.standardMeasure
  )

  const dimensionedStations = stations.map((ex) =>
    ex.id === selectedHyroxExercise.id
      ? primaryExercise
      : dimensionWorkout(ex, optimalSolution.multipliers[supportingStations.indexOf(ex)])
  )
  const run = dimensionWorkout(RUNNING_EXERCISE, runMultiplier)
  const orderedExercises = running
    ? dimensionedStations.flatMap((station) => [run, station])
    : dimensionedStations

  const totalWithRestSeconds = optimalSolution.totalTime
  const totalRestSeconds = restPeriodRound * optimalSolution.rounds
  const totalExerciseSeconds = totalWithRestSeconds - totalRestSeconds

  return {
    totalTimeRound: roundToDecimal(totalExerciseSeconds / 60),
    exercises: orderedExercises,
    rounds: optimalSolution.rounds,
    restPeriodSeconds: restPeriodRound,
    totalTimeWithRest: roundToDecimal(totalWithRestSeconds / 60),
  }
}
