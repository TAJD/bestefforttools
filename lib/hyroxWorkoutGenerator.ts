import {
  HyroxExercise,
  DimensionedExercise,
  WorkoutSolution,
  TimeBox,
  HyroxWorkout,
} from '../types/hyrox'

import { HYROX_EXERCISES, RUNNING_EXERCISE } from './hyroxExerciseData'
import { debugLog, fisherYatesShuffle } from './utils'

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

function calculateRoundTime(
  workout: Array<{ exercise: HyroxExercise; multiplier: number }>,
  estimatedTimePerPrimaryExercise: number
): number {
  return (
    estimatedTimePerPrimaryExercise +
    workout.reduce((acc, { exercise, multiplier }) => {
      return acc + timePerDistance(exercise) * exercise.standardMeasure * multiplier
    }, 0)
  )
}

function range(start: number, end: number, step: number = 1): number[] {
  if (step === 0) throw new Error('Step cannot be zero')
  const length = Math.floor((end - start) / step) + 1
  return Array.from({ length }, (_, i) => start + i * step)
}

function objectiveFunction(
  estimatedTimePerPrimaryExercise: number,
  exercises: HyroxExercise[],
  rounds: number,
  multipliers: number[],
  targetSeconds: number
): WorkoutSolution {
  const roundTime = calculateRoundTime(
    exercises.map((exercise, i) => ({
      exercise,
      multiplier: multipliers[i],
    })),
    estimatedTimePerPrimaryExercise
  )

  const totalTime = roundTime * rounds
  const timeDeviation = Math.abs(totalTime - targetSeconds)
  const balanceScore = calculateBalanceScore(multipliers)

  debugLog(`
    ----------------------------------------
    Workout Configuration:
    - Rounds: ${rounds}
    - Round time: ${roundTime}s
    - Total Time: ${Math.round(totalTime)}s
    - Target Time: ${targetSeconds}s
    - Time Deviation: ${Math.round(timeDeviation)}s (${Math.round((timeDeviation / targetSeconds) * 100)}%)
    - Balance Score: ${balanceScore.toFixed(2)}
    - Multipliers: [${multipliers.join(', ')}]
    ----------------------------------------
    `)

  return {
    rounds,
    multipliers,
    totalTime,
    timeDeviation,
    balanceScore,
  }
}

function iterateRanges(
  ranges: number[][],
  callback: (values: number[]) => void,
  current: number[] = []
) {
  if (current.length === ranges.length) {
    callback(current)
    return
  }

  const currentRange = ranges[current.length]
  for (const value of currentRange) {
    iterateRanges(ranges, callback, [...current, value])
  }
}

function generateWorkoutSolutions(
  exercises: HyroxExercise[],
  targetTimeMinutes: number,
  estimatedTimePerPrimaryExercise: number,
  maxRounds: number
): WorkoutSolution[] {
  const solutions: WorkoutSolution[] = []
  const targetSeconds = targetTimeMinutes * 60
  const exerciseRanges = exercises.map((exercise) => range(1, exercise.upperLimit))

  for (let rounds = 1; rounds <= maxRounds; rounds++) {
    iterateRanges(exerciseRanges, (multipliers) => {
      const solution = objectiveFunction(
        estimatedTimePerPrimaryExercise,
        exercises,
        rounds,
        multipliers,
        targetSeconds
      )
      solutions.push(solution)
    })
  }

  return solutions
}

function calculateBalanceScore(multipliers: number[]): number {
  const avg = multipliers.reduce((a, b) => a + b, 0) / multipliers.length
  return multipliers.reduce((acc, m) => acc + Math.abs(m - avg), 0)
}

function selectOptimalSolution(solutions: WorkoutSolution[]): WorkoutSolution {
  // Filter solutions within 25% of target time (relaxed from 10%)
  const validSolutions = solutions.filter((s) => s.timeDeviation < s.totalTime * 0.25)

  if (process.env.NODE_ENV === 'development') {
    debugLog(`Generated ${solutions.length} total solutions`)
    debugLog(`Found ${validSolutions.length} valid solutions (within 25% of target)`)
  }

  // If no valid solutions, fall back to best available solution
  if (validSolutions.length === 0) {
    if (process.env.NODE_ENV === 'development') {
      debugLog('No valid solutions found, using best available solution by time deviation')
    }
    return solutions.sort((a, b) => a.timeDeviation - b.timeDeviation)[0]
  }

  // Sort by Pareto dominance: minimize both time deviation and balance score
  const optimal = validSolutions.sort(
    (a, b) => a.timeDeviation + a.balanceScore - (b.timeDeviation + b.balanceScore)
  )[0]

  if (process.env.NODE_ENV === 'development') {
    debugLog(
      `Selected optimal solution: ${Math.round(optimal.totalTime / 60)}min (${Math.round((optimal.timeDeviation / (optimal.totalTime - optimal.timeDeviation)) * 100)}% deviation)`
    )
  }

  return optimal
}

function dimensionWorkout(exercise: HyroxExercise, multiplier: number): DimensionedExercise {
  const roundedAmount = multiplier * exercise.standardMeasure

  return {
    name: exercise.name,
    amountPerRound: roundedAmount,
    unit: exercise.unit,
  }
}

function findOptimalRestPeriod(
  exercises: HyroxExercise[],
  targetTimeMinutes: number,
  estimatedTimePerPrimaryExercise: number,
  maxRounds: number
): number {
  const MIN_REST = 30
  const MAX_REST = 200
  const REST_STEP = 10

  let bestRestPeriod = MIN_REST
  let bestScore = Infinity

  for (let restPeriod = MIN_REST; restPeriod <= MAX_REST; restPeriod += REST_STEP) {
    const solutions = generateWorkoutSolutions(
      exercises,
      targetTimeMinutes,
      estimatedTimePerPrimaryExercise + restPeriod,
      maxRounds
    )

    if (solutions.length === 0) continue

    const optimalSolution = selectOptimalSolution(solutions)
    if (!optimalSolution) continue

    // Score based on time deviation and balance, with preference for moderate rest periods
    const timeScore = optimalSolution.timeDeviation / (targetTimeMinutes * 60)
    const balanceScore = optimalSolution.balanceScore / exercises.length
    const restScore = Math.abs(restPeriod - 90) / 100 // Prefer rest periods around 90 seconds
    const totalScore = timeScore + balanceScore + restScore * 0.2

    if (totalScore < bestScore) {
      bestScore = totalScore
      bestRestPeriod = restPeriod
    }
  }

  return bestRestPeriod
}

export function generateHyroxGenericWorkout(
  selectedTimeBox: TimeBox,
  exerciseCount: number,
  availableExercises: HyroxExercise[],
  running: boolean
): HyroxWorkout {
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

  // Find optimal rest period between 30-200 seconds
  const optimalRestPeriod = findOptimalRestPeriod(
    initialExercises.map(({ exercise }) => exercise),
    selectedTimeBox.value,
    averageTimePerExercise,
    selectedTimeBox.max_rounds
  )

  const solutions = generateWorkoutSolutions(
    initialExercises.map(({ exercise }) => exercise),
    selectedTimeBox.value,
    averageTimePerExercise + optimalRestPeriod,
    selectedTimeBox.max_rounds
  )

  const optimalSolution = selectOptimalSolution(solutions) || {
    rounds: 1,
    multipliers: Array(initialExercises.length).fill(1.0),
    totalTime: selectedTimeBox.value * 60,
    timeDeviation: 0,
    balanceScore: 0,
  }

  const dimensionedExercises = initialExercises.map((ex, i) =>
    dimensionWorkout(ex.exercise, optimalSolution.multipliers[i])
  )

  return {
    totalTimeRound: optimalSolution.totalTime / 60,
    exercises: dimensionedExercises,
    rounds: optimalSolution.rounds,
    restPeriod: optimalRestPeriod,
  }
}

export function generateHyroxTransitionWorkout(
  selectedTimeBox: TimeBox,
  selectedHyroxExercise: HyroxExercise,
  percentageRaceDistance: number,
  running: boolean,
  strictTransitions: boolean = true
): HyroxWorkout {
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

  // Find optimal rest period between 30-200 seconds
  const optimalRestPeriod = findOptimalRestPeriod(
    initialExercises.map(({ exercise }) => exercise),
    selectedTimeBox.value,
    estimatedTimePerPrimaryExercise,
    selectedTimeBox.max_rounds
  )

  const solutions = generateWorkoutSolutions(
    initialExercises.map(({ exercise }) => exercise),
    selectedTimeBox.value,
    estimatedTimePerPrimaryExercise + optimalRestPeriod,
    selectedTimeBox.max_rounds
  )

  const optimalSolution = selectOptimalSolution(solutions) || {
    rounds: 1,
    multipliers: Array(initialExercises.length).fill(1.0),
    totalTime: selectedTimeBox.value * 60,
    timeDeviation: 0,
    balanceScore: 0,
  }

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
    restPeriod: optimalRestPeriod,
  }
}
