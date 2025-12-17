import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  generateHyroxGenericWorkout,
  generateHyroxTransitionWorkout,
  WorkoutValidationError,
} from './hyroxWorkoutGenerator'
import { HYROX_EXERCISES, TIME_BOXES } from './hyroxExerciseData'
import { HyroxExercise, TimeBox } from '@/types/hyrox'

describe('hyroxWorkoutGenerator', () => {
  describe('generateHyroxGenericWorkout', () => {
    const validTimeBox = TIME_BOXES[0] // 20 minutes

    it('should generate a valid workout with correct structure', () => {
      const workout = generateHyroxGenericWorkout(validTimeBox, 3, HYROX_EXERCISES, false)

      expect(workout).toHaveProperty('totalTimeRound')
      expect(workout).toHaveProperty('exercises')
      expect(workout).toHaveProperty('rounds')
      expect(workout).toHaveProperty('restPeriodSeconds')
      expect(workout).toHaveProperty('totalTimeWithRest')
      expect(workout.exercises.length).toBe(3)
      expect(workout.rounds).toBeGreaterThanOrEqual(1)
    })

    it('should include running exercise when running is true', () => {
      const workout = generateHyroxGenericWorkout(validTimeBox, 2, HYROX_EXERCISES, true)

      expect(workout.exercises.length).toBe(3) // 2 selected + 1 running
      expect(workout.exercises.some((ex) => ex.name === 'Running')).toBe(true)
    })

    it('should return rest period information', () => {
      const workout = generateHyroxGenericWorkout(validTimeBox, 3, HYROX_EXERCISES, false)

      expect(workout.restPeriodSeconds).toBeGreaterThanOrEqual(30)
      expect(workout.restPeriodSeconds).toBeLessThanOrEqual(120)
      expect(workout.restPeriodSeconds % 15).toBe(0) // Increments of 15
      expect(workout.totalTimeWithRest).toBeGreaterThan(workout.totalTimeRound)
    })

    it('should round total time to avoid floating point issues', () => {
      const workout = generateHyroxGenericWorkout(validTimeBox, 3, HYROX_EXERCISES, false)

      // Check that totalTimeRound has at most 1 decimal place
      const decimalPlaces = (workout.totalTimeRound.toString().split('.')[1] || '').length
      expect(decimalPlaces).toBeLessThanOrEqual(1)
    })

    it('should throw error for null time box', () => {
      expect(() =>
        generateHyroxGenericWorkout(null as unknown as TimeBox, 3, HYROX_EXERCISES, false)
      ).toThrow(WorkoutValidationError)
    })

    it('should throw error for zero exercise count', () => {
      expect(() => generateHyroxGenericWorkout(validTimeBox, 0, HYROX_EXERCISES, false)).toThrow(
        WorkoutValidationError
      )
    })

    it('should throw error for negative exercise count', () => {
      expect(() => generateHyroxGenericWorkout(validTimeBox, -1, HYROX_EXERCISES, false)).toThrow(
        WorkoutValidationError
      )
    })

    it('should throw error for empty exercises array', () => {
      expect(() => generateHyroxGenericWorkout(validTimeBox, 3, [], false)).toThrow(
        WorkoutValidationError
      )
    })

    it('should handle exercise count greater than available exercises', () => {
      // Should not throw, but should return fewer exercises
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      const workout = generateHyroxGenericWorkout(validTimeBox, 100, HYROX_EXERCISES, false)

      expect(workout.exercises.length).toBeLessThanOrEqual(HYROX_EXERCISES.length)
      consoleSpy.mockRestore()
    })

    it('should work with different time boxes', () => {
      TIME_BOXES.forEach((timeBox) => {
        const workout = generateHyroxGenericWorkout(timeBox, 3, HYROX_EXERCISES, false)
        expect(workout.rounds).toBeLessThanOrEqual(timeBox.max_rounds)
      })
    })
  })

  describe('generateHyroxTransitionWorkout', () => {
    const validTimeBox = TIME_BOXES[0]
    const validExercise = HYROX_EXERCISES[0] // SkiErg

    it('should generate a valid transition workout with correct structure', () => {
      const workout = generateHyroxTransitionWorkout(validTimeBox, validExercise, 0.5, false, true)

      expect(workout).toHaveProperty('totalTimeRound')
      expect(workout).toHaveProperty('exercises')
      expect(workout).toHaveProperty('rounds')
      expect(workout).toHaveProperty('restPeriodSeconds')
      expect(workout).toHaveProperty('totalTimeWithRest')
      // Primary exercise + 2 transition exercises
      expect(workout.exercises.length).toBe(3)
    })

    it('should include primary exercise as first exercise', () => {
      const workout = generateHyroxTransitionWorkout(validTimeBox, validExercise, 0.5, false, true)

      expect(workout.exercises[0].name).toBe(validExercise.name)
    })

    it('should include running when running is true', () => {
      const workout = generateHyroxTransitionWorkout(validTimeBox, validExercise, 0.5, true, true)

      // Primary + 2 transitions + running
      expect(workout.exercises.length).toBe(4)
      expect(workout.exercises.some((ex) => ex.name === 'Running')).toBe(true)
    })

    it('should return rest period information', () => {
      const workout = generateHyroxTransitionWorkout(validTimeBox, validExercise, 0.5, false, true)

      expect(workout.restPeriodSeconds).toBeGreaterThanOrEqual(30)
      expect(workout.restPeriodSeconds).toBeLessThanOrEqual(120)
      expect(workout.totalTimeWithRest).toBeGreaterThanOrEqual(workout.totalTimeRound)
    })

    describe('strict transitions', () => {
      it('should use correct previous and next exercises for SkiErg (first exercise)', () => {
        const skiErg = HYROX_EXERCISES[0] // id: 1
        const workout = generateHyroxTransitionWorkout(validTimeBox, skiErg, 0.5, false, true)

        const exerciseNames = workout.exercises.map((ex) => ex.name)
        // SkiErg (primary), Farmers Carry (previous - last in list), Sled Push (next)
        expect(exerciseNames).toContain('SkiErg')
        expect(exerciseNames).toContain('Farmers Carry') // Last exercise wraps to first
        expect(exerciseNames).toContain('Sled Push') // Next exercise
      })

      it('should use correct previous and next exercises for Farmers Carry (last exercise)', () => {
        const farmersCarry = HYROX_EXERCISES[7] // id: 8
        const workout = generateHyroxTransitionWorkout(validTimeBox, farmersCarry, 0.5, false, true)

        const exerciseNames = workout.exercises.map((ex) => ex.name)
        // Farmers Carry (primary), Wall Balls (previous), SkiErg (next - wraps)
        expect(exerciseNames).toContain('Farmers Carry')
        expect(exerciseNames).toContain('Wall Balls') // Previous exercise
        expect(exerciseNames).toContain('SkiErg') // Wraps around to first
      })

      it('should use correct previous and next for middle exercise', () => {
        const rowing = HYROX_EXERCISES[4] // id: 5, middle of array
        const workout = generateHyroxTransitionWorkout(validTimeBox, rowing, 0.5, false, true)

        const exerciseNames = workout.exercises.map((ex) => ex.name)
        expect(exerciseNames).toContain('Rowing')
        expect(exerciseNames).toContain('Burpee Broad Jumps') // Previous
        expect(exerciseNames).toContain('Lunges') // Next
      })
    })

    describe('non-strict transitions', () => {
      it('should select random exercises that are not the primary', () => {
        const workout = generateHyroxTransitionWorkout(
          validTimeBox,
          validExercise,
          0.5,
          false,
          false
        )

        // Should not contain primary exercise twice
        const primaryCount = workout.exercises.filter((ex) => ex.name === validExercise.name).length
        expect(primaryCount).toBe(1) // Only the primary exercise itself
      })
    })

    describe('input validation', () => {
      it('should throw error for null time box', () => {
        expect(() =>
          generateHyroxTransitionWorkout(
            null as unknown as TimeBox,
            validExercise,
            0.5,
            false,
            true
          )
        ).toThrow(WorkoutValidationError)
      })

      it('should throw error for null exercise', () => {
        expect(() =>
          generateHyroxTransitionWorkout(
            validTimeBox,
            null as unknown as HyroxExercise,
            0.5,
            false,
            true
          )
        ).toThrow(WorkoutValidationError)
      })

      it('should throw error for zero percentage race distance', () => {
        expect(() =>
          generateHyroxTransitionWorkout(validTimeBox, validExercise, 0, false, true)
        ).toThrow(WorkoutValidationError)
      })

      it('should throw error for negative percentage race distance', () => {
        expect(() =>
          generateHyroxTransitionWorkout(validTimeBox, validExercise, -0.5, false, true)
        ).toThrow(WorkoutValidationError)
      })

      it('should throw error for percentage race distance > 1.5', () => {
        expect(() =>
          generateHyroxTransitionWorkout(validTimeBox, validExercise, 2.0, false, true)
        ).toThrow(WorkoutValidationError)
      })

      it('should accept percentage race distance at boundary (1.5)', () => {
        expect(() =>
          generateHyroxTransitionWorkout(validTimeBox, validExercise, 1.5, false, true)
        ).not.toThrow()
      })

      it('should accept valid percentage race distance (0.1 - 1.5)', () => {
        const percentages = [0.1, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5]
        percentages.forEach((pct) => {
          expect(() =>
            generateHyroxTransitionWorkout(validTimeBox, validExercise, pct, false, true)
          ).not.toThrow()
        })
      })
    })

    describe('primary exercise calculation', () => {
      it('should calculate primary exercise amount based on percentage', () => {
        const workout50 = generateHyroxTransitionWorkout(
          validTimeBox,
          validExercise,
          0.5,
          false,
          true
        )
        const workout100 = generateHyroxTransitionWorkout(
          validTimeBox,
          validExercise,
          1.0,
          false,
          true
        )

        // At 50%, amount should be half of competition distance
        const expectedAmount50 =
          (validExercise.competitionDistance * 0.5) / validExercise.standardMeasure
        expect(workout50.exercises[0].amountPerRound).toBe(
          expectedAmount50 * validExercise.standardMeasure
        )

        // At 100%, amount should equal competition distance
        const expectedAmount100 = validExercise.competitionDistance
        expect(workout100.exercises[0].amountPerRound).toBe(expectedAmount100)
      })
    })
  })

  describe('WorkoutValidationError', () => {
    it('should be an instance of Error', () => {
      const error = new WorkoutValidationError('test error')
      expect(error).toBeInstanceOf(Error)
    })

    it('should have the correct name', () => {
      const error = new WorkoutValidationError('test error')
      expect(error.name).toBe('WorkoutValidationError')
    })

    it('should have the correct message', () => {
      const error = new WorkoutValidationError('test error message')
      expect(error.message).toBe('test error message')
    })
  })
})
