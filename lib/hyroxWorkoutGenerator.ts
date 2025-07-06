import {
  HyroxExercise,
  DimensionedExercise,
  TimeBox,
  HyroxWorkout,
} from '../types/hyrox'

import { HYROX_EXERCISES, RUNNING_EXERCISE } from './hyroxExerciseData'
import { fisherYatesShuffle } from './utils'
import { solveWithGeneticAlgorithm } from './geneticAlgorithm'

function getPreviousOrRandomExercise(currentExerciseId: number): HyroxExercise {
  const currentIndex = HYROX_EXERCISES.findIndex((ex) => ex.id === currentExerciseId)

  // If there's a previous exercise, return it
  if (currentIndex > 0) {
    return HYROX_EXERCISES[currentIndex - 1]
  }

  // Get all exercises except the current one and the next one
  const availableExercises = HYROX_EXERCISES.filter(
    (ex, index) => index !== currentIndex && index !== (currentIndex + 1) % HYROX_EXERCISES.length
  )

  // Return a random exercise from the available ones
  return availableExercises[Math.floor(Math.random() * availableExercises.length)]
}

function getNextOrRandomExercise(
  currentExerciseId: number,
  previousExerciseId: number
): HyroxExercise {
  const currentIndex = HYROX_EXERCISES.findIndex((ex) => ex.id === currentExerciseId)

  // If there's a next exercise, return it
  if (currentIndex < HYROX_EXERCISES.length - 1) {
    const nextExercise = HYROX_EXERCISES[currentIndex + 1]
    // If next exercise isn't the previous exercise, return it
    if (nextExercise.id !== previousExerciseId) {
      return nextExercise
    }
  }

  // Get all exercises except the current one and the previous one
  const availableExercises = HYROX_EXERCISES.filter(
    (ex) => ex.id !== currentExerciseId && ex.id !== previousExerciseId
  )

  // Return a random exercise from the available ones
  return availableExercises[Math.floor(Math.random() * availableExercises.length)]
}

function selectRandomExercises(
  exercises: HyroxExercise[],
  selectedExerciseId: number,
  count: number
): HyroxExercise[] {
  // Get all exercises except the selected one (if selectedExerciseId is -1, use all exercises)
  const availableExercises =
    selectedExerciseId === -1 ? exercises : exercises.filter((ex) => ex.id !== selectedExerciseId)

  // Shuffle the available exercises
  const shuffled = fisherYatesShuffle(availableExercises)

  // Return the first 'count' exercises
  return shuffled.slice(0, count)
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

export function generateHyroxGenericWorkout(
  selectedTimeBox: TimeBox,
  exerciseCount: number,
  availableExercises: HyroxExercise[],
  running: boolean
): HyroxWorkout {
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

  const optimalSolution = solveWithGeneticAlgorithm(
    initialExercises.map(({ exercise }) => exercise),
    selectedTimeBox.value,
    averageTimePerExercise + restPeriodRound,
    selectedTimeBox.max_rounds
  )

  const dimensionedExercises = initialExercises.map((ex, i) =>
    dimensionWorkout(ex.exercise, optimalSolution.multipliers[i])
  )

  return {
    totalTimeRound: optimalSolution.totalTime / 60,
    exercises: dimensionedExercises,
    rounds: optimalSolution.rounds,
  }
}

export function generateHyroxTransitionWorkout(
  selectedTimeBox: TimeBox,
  selectedHyroxExercise: HyroxExercise,
  percentageRaceDistance: number,
  running: boolean,
  strictTransitions: boolean = true
): HyroxWorkout {
  const restPeriodRound = generateRestPeriod()
  const estimatedTimePerPrimaryExercise =
    timePerDistance(selectedHyroxExercise) *
    selectedHyroxExercise.competitionDistance *
    percentageRaceDistance

  let selectedExercises: HyroxExercise[]

  if (strictTransitions) {
    const previousExercise = getPreviousOrRandomExercise(selectedHyroxExercise.id)
    const nextExercise = getNextOrRandomExercise(selectedHyroxExercise.id, previousExercise.id)
    selectedExercises = [previousExercise, nextExercise]
  } else {
    selectedExercises = selectRandomExercises(HYROX_EXERCISES, selectedHyroxExercise.id, 2)
  }

  const initialExercises = running
    ? [
        { exercise: selectedExercises[0] },
        { exercise: selectedExercises[1] },
        { exercise: RUNNING_EXERCISE },
      ]
    : [{ exercise: selectedExercises[0] }, { exercise: selectedExercises[1] }]

  const optimalSolution = solveWithGeneticAlgorithm(
    initialExercises.map(({ exercise }) => exercise),
    selectedTimeBox.value,
    estimatedTimePerPrimaryExercise + restPeriodRound,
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

  return {
    totalTimeRound: optimalSolution.totalTime / 60,
    exercises: [primaryExercise, ...dimensionedExercises],
    rounds: optimalSolution.rounds,
  }
}
