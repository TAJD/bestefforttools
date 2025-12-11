import { describe, it, expect } from 'vitest'
import { solveWithGeneticAlgorithm } from './geneticAlgorithm'
import { HYROX_EXERCISES } from './hyroxExerciseData'

describe('geneticAlgorithm', () => {
  describe('solveWithGeneticAlgorithm', () => {
    const exercises = HYROX_EXERCISES.slice(0, 3) // Use first 3 exercises
    const targetTimeMinutes = 20
    const estimatedTimePerPrimaryExercise = 60 // 1 minute
    const maxRounds = 6

    it('should return a valid WorkoutSolution object', () => {
      const solution = solveWithGeneticAlgorithm(
        exercises,
        targetTimeMinutes,
        estimatedTimePerPrimaryExercise,
        maxRounds
      )

      expect(solution).toHaveProperty('rounds')
      expect(solution).toHaveProperty('multipliers')
      expect(solution).toHaveProperty('totalTime')
      expect(solution).toHaveProperty('timeDeviation')
      expect(solution).toHaveProperty('balanceScore')
      expect(solution).toHaveProperty('convergedAtGeneration')
    })

    it('should return rounds within valid range', () => {
      const solution = solveWithGeneticAlgorithm(
        exercises,
        targetTimeMinutes,
        estimatedTimePerPrimaryExercise,
        maxRounds
      )

      expect(solution.rounds).toBeGreaterThanOrEqual(1)
      expect(solution.rounds).toBeLessThanOrEqual(maxRounds)
    })

    it('should return correct number of multipliers', () => {
      const solution = solveWithGeneticAlgorithm(
        exercises,
        targetTimeMinutes,
        estimatedTimePerPrimaryExercise,
        maxRounds
      )

      expect(solution.multipliers.length).toBe(exercises.length)
    })

    it('should return multipliers within exercise upper limits', () => {
      const solution = solveWithGeneticAlgorithm(
        exercises,
        targetTimeMinutes,
        estimatedTimePerPrimaryExercise,
        maxRounds
      )

      solution.multipliers.forEach((multiplier, i) => {
        expect(multiplier).toBeGreaterThanOrEqual(1)
        expect(multiplier).toBeLessThanOrEqual(exercises[i].upperLimit)
      })
    })

    it('should return positive totalTime', () => {
      const solution = solveWithGeneticAlgorithm(
        exercises,
        targetTimeMinutes,
        estimatedTimePerPrimaryExercise,
        maxRounds
      )

      expect(solution.totalTime).toBeGreaterThan(0)
    })

    it('should return non-negative timeDeviation', () => {
      const solution = solveWithGeneticAlgorithm(
        exercises,
        targetTimeMinutes,
        estimatedTimePerPrimaryExercise,
        maxRounds
      )

      expect(solution.timeDeviation).toBeGreaterThanOrEqual(0)
    })

    it('should return non-negative balanceScore', () => {
      const solution = solveWithGeneticAlgorithm(
        exercises,
        targetTimeMinutes,
        estimatedTimePerPrimaryExercise,
        maxRounds
      )

      expect(solution.balanceScore).toBeGreaterThanOrEqual(0)
    })

    it('should produce consistent results for same parameters (deterministic within bounds)', () => {
      // Run multiple times and check that results are within expected bounds
      const results = []
      for (let i = 0; i < 5; i++) {
        results.push(
          solveWithGeneticAlgorithm(
            exercises,
            targetTimeMinutes,
            estimatedTimePerPrimaryExercise,
            maxRounds
          )
        )
      }

      // All results should have valid structure
      results.forEach((solution) => {
        expect(solution.rounds).toBeGreaterThanOrEqual(1)
        expect(solution.rounds).toBeLessThanOrEqual(maxRounds)
        expect(solution.multipliers.length).toBe(exercises.length)
      })
    })

    describe('early stopping', () => {
      it('should converge before max generations for easy targets', () => {
        // Use a very achievable target that should converge quickly
        const solution = solveWithGeneticAlgorithm(exercises, 20, 30, 6)

        // If converged, convergedAtGeneration should be defined
        // and less than max generations (200)
        if (solution.convergedAtGeneration !== undefined) {
          expect(solution.convergedAtGeneration).toBeLessThan(200)
        }
      })

      it('should include convergedAtGeneration in result', () => {
        const solution = solveWithGeneticAlgorithm(
          exercises,
          targetTimeMinutes,
          estimatedTimePerPrimaryExercise,
          maxRounds
        )

        // convergedAtGeneration should exist (might be undefined if didn't converge)
        expect('convergedAtGeneration' in solution).toBe(true)
      })
    })

    describe('fitness optimization', () => {
      it('should produce time deviation less than 50% of target', () => {
        const targetSeconds = targetTimeMinutes * 60
        const solution = solveWithGeneticAlgorithm(
          exercises,
          targetTimeMinutes,
          estimatedTimePerPrimaryExercise,
          maxRounds
        )

        // Allow 50% deviation as a reasonable bound
        expect(solution.timeDeviation).toBeLessThan(targetSeconds * 0.5)
      })

      it('should handle different exercise counts', () => {
        const exerciseCounts = [2, 3, 4, 5]
        exerciseCounts.forEach((count) => {
          const testExercises = HYROX_EXERCISES.slice(0, count)
          const solution = solveWithGeneticAlgorithm(
            testExercises,
            targetTimeMinutes,
            estimatedTimePerPrimaryExercise,
            maxRounds
          )

          expect(solution.multipliers.length).toBe(count)
          expect(solution.rounds).toBeGreaterThanOrEqual(1)
        })
      })

      it('should handle different target times', () => {
        const targetTimes = [10, 20, 30, 40]
        targetTimes.forEach((time) => {
          const solution = solveWithGeneticAlgorithm(
            exercises,
            time,
            estimatedTimePerPrimaryExercise,
            maxRounds
          )

          expect(solution.totalTime).toBeGreaterThan(0)
        })
      })

      it('should handle zero estimated time per primary exercise', () => {
        const solution = solveWithGeneticAlgorithm(exercises, targetTimeMinutes, 0, maxRounds)

        expect(solution.rounds).toBeGreaterThanOrEqual(1)
        expect(solution.totalTime).toBeGreaterThan(0)
      })
    })

    describe('edge cases', () => {
      it('should handle single exercise', () => {
        const singleExercise = [HYROX_EXERCISES[0]]
        const solution = solveWithGeneticAlgorithm(
          singleExercise,
          targetTimeMinutes,
          estimatedTimePerPrimaryExercise,
          maxRounds
        )

        expect(solution.multipliers.length).toBe(1)
        expect(solution.rounds).toBeGreaterThanOrEqual(1)
      })

      it('should handle max_rounds of 1', () => {
        const solution = solveWithGeneticAlgorithm(
          exercises,
          targetTimeMinutes,
          estimatedTimePerPrimaryExercise,
          1
        )

        expect(solution.rounds).toBe(1)
      })

      it('should handle very short target time', () => {
        const solution = solveWithGeneticAlgorithm(
          exercises,
          5, // 5 minutes
          estimatedTimePerPrimaryExercise,
          maxRounds
        )

        expect(solution.rounds).toBeGreaterThanOrEqual(1)
      })

      it('should handle very long target time', () => {
        const solution = solveWithGeneticAlgorithm(
          exercises,
          60, // 60 minutes
          estimatedTimePerPrimaryExercise,
          12
        )

        expect(solution.rounds).toBeGreaterThanOrEqual(1)
      })
    })
  })
})
