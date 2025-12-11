import { HyroxExercise, DimensionedExercise, TimeBox, HyroxWorkout } from '../types/hyrox'

import { HYROX_EXERCISES, RUNNING_EXERCISE } from './hyroxExerciseData'
import { fisherYatesShuffle } from './utils'
import { solveWithGeneticAlgorithm } from './geneticAlgorithm'

// Validation error class for better error handling
export class WorkoutValidationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'WorkoutValidationError'
  }
}

// Round to specified decimal places to avoid floating point display issues
function roundToDecimal(value: number, decimals: number = 1): number {
  const factor = Math.pow(10, decimals)
  return Math.round(value * factor) / factor
}

/**
 * Get the previous exercise in the HYROX race order (with circular wrap-around).
 * For the first exercise (SkiErg), returns the last exercise (Farmers Carry).
 */
function getPreviousExercise(currentExerciseId: number): HyroxExercise {
  const currentIndex = HYROX_EXERCISES.findIndex((ex) => ex.id === currentExerciseId)

  if (currentIndex === -1) {
    throw new WorkoutValidationError(`Exercise with id ${currentExerciseId} not found`)
  }

  // Circular wrap-around: if at first exercise, return last exercise
  const previousIndex =
    (currentIndex - 1 + HYROX_EXERCISES.length) % HYROX_EXERCISES.length
  return HYROX_EXERCISES[previousIndex]
}

/**
 * Get the next exercise in the HYROX race order (with circular wrap-around).
 * For the last exercise (Farmers Carry), returns the first exercise (SkiErg).
 */
function getNextExercise(currentExerciseId: number): HyroxExercise {
  const currentIndex = HYROX_EXERCISES.findIndex((ex) => ex.id === currentExerciseId)

  if (currentIndex === -1) {
    throw new WorkoutValidationError(`Exercise with id ${currentExerciseId} not found`)
  }

  // Circular wrap-around: if at last exercise, return first exercise
  const nextIndex = (currentIndex + 1) % HYROX_EXERCISES.length
  return HYROX_EXERCISES[nextIndex]
}

/**
 * Get random previous exercise (excluding current and next).
 * Used when strict transitions are disabled.
 */
function getRandomPreviousExercise(currentExerciseId: number): HyroxExercise {
  const currentIndex = HYROX_EXERCISES.findIndex((ex) => ex.id === currentExerciseId)
  const nextIndex = (currentIndex + 1) % HYROX_EXERCISES.length

  // Get all exercises except the current one and the next one
  const availableExercises = HYROX_EXERCISES.filter(
    (_, index) => index !== currentIndex && index !== nextIndex
  )

  if (availableExercises.length === 0) {
    throw new WorkoutValidationError('No available exercises for random selection')
  }

  return availableExercises[Math.floor(Math.random() * availableExercises.length)]
}

/**
 * Get random next exercise (excluding current and previous).
 * Used when strict transitions are disabled.
 */
function getRandomNextExercise(
  currentExerciseId: number,
  previousExerciseId: number
): HyroxExercise {
  // Get all exercises except the current one and the previous one
  const availableExercises = HYROX_EXERCISES.filter(
    (ex) => ex.id !== currentExerciseId && ex.id !== previousExerciseId
  )

  if (availableExercises.length === 0) {
    throw new WorkoutValidationError('No available exercises for random selection')
  }

  return availableExercises[Math.floor(Math.random() * availableExercises.length)]
}

function selectRandomExercises(
  exercises: HyroxExercise[],
  selectedExerciseId: number,
  count: number
): HyroxExercise[] {
  if (!exercises || exercises.length === 0) {
    throw new WorkoutValidationError('No exercises provided for selection')
  }

  if (count <= 0) {
    throw new WorkoutValidationError('Exercise count must be greater than 0')
  }

  // Get all exercises except the selected one (if selectedExerciseId is -1, use all exercises)
  const availableExercises =
    selectedExerciseId === -1 ? exercises : exercises.filter((ex) => ex.id !== selectedExerciseId)

  if (availableExercises.length === 0) {
    throw new WorkoutValidationError('No available exercises after filtering')
  }

  // Clamp count to available exercises to prevent returning fewer than expected
  const actualCount = Math.min(count, availableExercises.length)

  if (actualCount < count) {
    console.warn(
      `Requested ${count} exercises but only ${availableExercises.length} available. Using ${actualCount}.`
    )
  }

  // Shuffle the available exercises
  const shuffled = fisherYatesShuffle(availableExercises)

  // Return the first 'actualCount' exercises
  return shuffled.slice(0, actualCount)
}

function timePerDistance(exercise: HyroxExercise): number {
  return exercise.timePerStandardMeasure / exercise.standardMeasure
}

function generateRestPeriod(): number {
  // Generate rest period between 30-120 seconds in increments of 15
  const minRest = 30
  const maxRest = 120
  const increment = 15
  const steps = (maxRest - minRest) / increment
  return minRest + Math.floor(Math.random() * (steps + 1)) * increment
}

function dimensionWorkout(exercise: HyroxExercise, multiplier: number): DimensionedExercise {
  const roundedAmount = multiplier * exercise.standardMeasure

  return {
    name: exercise.name,
    amountPerRound: roundedAmount,
    unit: exercise.unit,
  }
}

/**
 * Validates input parameters for generic workout generation.
 */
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
  running: boolean
): HyroxWorkout {
  // Validate inputs
  validateGenericWorkoutParams(selectedTimeBox, exerciseCount, availableExercises)

  const restPeriodRound = generateRestPeriod()
  // Select random exercises from available pool
  const selectedExercises = selectRandomExercises(availableExercises, -1, exerciseCount)

  // Calculate estimated time per exercise (average across all exercises)
  const averageTimePerExercise =
    selectedExercises.reduce((acc, exercise) => {
      return acc + timePerDistance(exercise) * exercise.standardMeasure
    }, 0) / selectedExercises.length

  const initialExercises = running
    ? [...selectedExercises.map((exercise) => ({ exercise })), { exercise: RUNNING_EXERCISE }]
    : selectedExercises.map((exercise) => ({ exercise }))

  // For generic workouts, we don't have a primary exercise, so we pass rest period only
  const optimalSolution = solveWithGeneticAlgorithm(
    initialExercises.map(({ exercise }) => exercise),
    selectedTimeBox.value,
    restPeriodRound, // Only rest period, no primary exercise time
    selectedTimeBox.max_rounds
  )

  const dimensionedExercises = initialExercises.map((ex, i) =>
    dimensionWorkout(ex.exercise, optimalSolution.multipliers[i])
  )

  // Calculate total time including rest periods
  const totalTimeMinutes = roundToDecimal(optimalSolution.totalTime / 60)
  const totalRestSeconds = restPeriodRound * optimalSolution.rounds
  const totalTimeWithRestMinutes = roundToDecimal(
    (optimalSolution.totalTime + totalRestSeconds) / 60
  )

  return {
    totalTimeRound: totalTimeMinutes,
    exercises: dimensionedExercises,
    rounds: optimalSolution.rounds,
    restPeriodSeconds: restPeriodRound,
    totalTimeWithRest: totalTimeWithRestMinutes,
  }
}

/**
 * Validates input parameters for transition workout generation.
 */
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

export function generateHyroxTransitionWorkout(
  selectedTimeBox: TimeBox,
  selectedHyroxExercise: HyroxExercise,
  percentageRaceDistance: number,
  running: boolean,
  strictTransitions: boolean = true
): HyroxWorkout {
  // Validate inputs
  validateTransitionWorkoutParams(selectedTimeBox, selectedHyroxExercise, percentageRaceDistance)

  const restPeriodRound = generateRestPeriod()

  // Calculate primary exercise time (this will be added separately, not counted in GA)
  const estimatedTimePerPrimaryExercise =
    timePerDistance(selectedHyroxExercise) *
    selectedHyroxExercise.competitionDistance *
    percentageRaceDistance

  let selectedExercises: HyroxExercise[]

  if (strictTransitions) {
    // Use proper circular wrap-around for strict transitions
    const previousExercise = getPreviousExercise(selectedHyroxExercise.id)
    const nextExercise = getNextExercise(selectedHyroxExercise.id)
    selectedExercises = [previousExercise, nextExercise]
  } else {
    // Use random exercises for non-strict transitions
    const previousExercise = getRandomPreviousExercise(selectedHyroxExercise.id)
    const nextExercise = getRandomNextExercise(selectedHyroxExercise.id, previousExercise.id)
    selectedExercises = [previousExercise, nextExercise]
  }

  const initialExercises = running
    ? [
        { exercise: selectedExercises[0] },
        { exercise: selectedExercises[1] },
        { exercise: RUNNING_EXERCISE },
      ]
    : [{ exercise: selectedExercises[0] }, { exercise: selectedExercises[1] }]

  // Pass only the rest period to GA - primary exercise is calculated separately
  // This fixes the double-counting bug where primary exercise was included in GA
  // and then added again to the output
  const optimalSolution = solveWithGeneticAlgorithm(
    initialExercises.map(({ exercise }) => exercise),
    selectedTimeBox.value,
    restPeriodRound, // Only rest period, primary exercise handled separately
    selectedTimeBox.max_rounds
  )

  const primaryExercise = dimensionWorkout(
    selectedHyroxExercise,
    (selectedHyroxExercise.competitionDistance * percentageRaceDistance) /
      selectedHyroxExercise.standardMeasure
  )

  const dimensionedExercises = initialExercises.map((ex, i) =>
    dimensionWorkout(ex.exercise, optimalSolution.multipliers[i])
  )

  // Calculate actual total time including primary exercise
  const primaryExerciseTimePerRound = estimatedTimePerPrimaryExercise
  const totalExerciseTime = optimalSolution.totalTime + primaryExerciseTimePerRound * optimalSolution.rounds
  const totalTimeMinutes = roundToDecimal(totalExerciseTime / 60)

  // Calculate total time including rest periods
  const totalRestSeconds = restPeriodRound * optimalSolution.rounds
  const totalTimeWithRestMinutes = roundToDecimal(
    (totalExerciseTime + totalRestSeconds) / 60
  )

  return {
    totalTimeRound: totalTimeMinutes,
    exercises: [primaryExercise, ...dimensionedExercises],
    rounds: optimalSolution.rounds,
    restPeriodSeconds: restPeriodRound,
    totalTimeWithRest: totalTimeWithRestMinutes,
  }
}
