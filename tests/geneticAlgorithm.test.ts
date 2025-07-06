import { describe, it, expect, vi } from 'vitest'
import { solveWithGeneticAlgorithm } from '../lib/geneticAlgorithm'
import { HyroxExercise, WorkoutSolution } from '../types/hyrox'
import { HYROX_EXERCISES } from '../lib/hyroxExerciseData'

// Mock the random function to make tests deterministic
let seed = 0
vi.spyOn(Math, 'random').mockImplementation(() => {
  seed = (seed + 0.1) % 1
  return seed
})

describe('solveWithGeneticAlgorithm', () => {
  const mockExercises: HyroxExercise[] = HYROX_EXERCISES.slice(0, 3)
  const targetTimeMinutes = 45
  const estimatedTimePerPrimaryExercise = 120 // 2 minutes
  const maxRounds = 8

  it('should return a valid workout solution', () => {
    const solution = solveWithGeneticAlgorithm(
      mockExercises,
      targetTimeMinutes,
      estimatedTimePerPrimaryExercise,
      maxRounds
    )

    expect(solution).toBeDefined()
    expect(solution.rounds).toBeGreaterThan(0)
    expect(solution.rounds).toBeLessThanOrEqual(maxRounds)
    expect(solution.multipliers).toHaveLength(mockExercises.length)
    solution.multipliers.forEach((m, i) => {
      expect(m).toBeGreaterThan(0)
      expect(m).toBeLessThanOrEqual(mockExercises[i].upperLimit)
    })
  })

  it('should produce a deterministic result with a fixed seed', () => {
    seed = 0 // Reset seed
    const solution1 = solveWithGeneticAlgorithm(
      mockExercises,
      targetTimeMinutes,
      estimatedTimePerPrimaryExercise,
      maxRounds
    )

    seed = 0 // Reset seed again
    const solution2 = solveWithGeneticAlgorithm(
      mockExercises,
      targetTimeMinutes,
      estimatedTimePerPrimaryExercise,
      maxRounds
    )

    expect(solution1).toEqual(solution2)
  })

  it('should handle a variable number of exercises', () => {
    const exercises4 = HYROX_EXERCISES.slice(0, 4)
    const solution4 = solveWithGeneticAlgorithm(
      exercises4,
      targetTimeMinutes,
      estimatedTimePerPrimaryExercise,
      maxRounds
    )
    expect(solution4.multipliers).toHaveLength(4)

    const exercises5 = HYROX_EXERCISES.slice(0, 5)
    const solution5 = solveWithGeneticAlgorithm(
      exercises5,
      targetTimeMinutes,
      estimatedTimePerPrimaryExercise,
      maxRounds
    )
    expect(solution5.multipliers).toHaveLength(5)
  })

  it('should generate a solution close to the target time', () => {
    const targetSeconds = targetTimeMinutes * 60
    const solution = solveWithGeneticAlgorithm(
      mockExercises,
      targetTimeMinutes,
      estimatedTimePerPrimaryExercise,
      maxRounds
    )

    // Allow for a reasonable deviation, as the GA is heuristic
    const deviationPercentage = (solution.timeDeviation / targetSeconds) * 100
    expect(deviationPercentage).toBeLessThan(50) // Expect less than 50% deviation
  })
})
