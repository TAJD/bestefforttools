import { describe, it, expect, vi } from 'vitest'
import {
  generateHyroxGenericWorkout,
  generateHyroxTransitionWorkout,
  WorkoutValidationError,
} from './hyroxWorkoutGenerator'
import { HYROX_EXERCISES, RACE_ORDERED_STATIONS, TIME_BOXES } from './hyroxExerciseData'
import { rngFromSeed } from './seededRng'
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
      const decimalPlaces = (workout.totalTimeRound.toString().split('.')[1] ?? '').length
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

    // Convenience builder for the common strict-transition, no-running case
    function makeOpts(
      overrides: Partial<Parameters<typeof generateHyroxTransitionWorkout>[0]> = {}
    ) {
      return {
        selectedTimeBox: validTimeBox,
        selectedHyroxExercise: validExercise,
        percentageRaceDistance: 0.5,
        running: false,
        strictTransitions: true,
        ...overrides,
      }
    }

    it('should generate a valid transition workout with correct structure', () => {
      const workout = generateHyroxTransitionWorkout(makeOpts())

      expect(workout).toHaveProperty('totalTimeRound')
      expect(workout).toHaveProperty('exercises')
      expect(workout).toHaveProperty('rounds')
      expect(workout).toHaveProperty('restPeriodSeconds')
      expect(workout).toHaveProperty('totalTimeWithRest')
      // Primary exercise + 2 transition exercises
      expect(workout.exercises.length).toBe(3)
    })

    it('should include primary exercise as first exercise', () => {
      const workout = generateHyroxTransitionWorkout(makeOpts())

      expect(workout.exercises[0].name).toBe(validExercise.name)
    })

    it('puts a run before every station when running is on, like the race', () => {
      const workout = generateHyroxTransitionWorkout(makeOpts({ running: true }))

      expect(workout.exercises.map((ex) => ex.name)).toEqual([
        'Running',
        'SkiErg',
        'Running',
        'Sled Push',
        'Running',
        'Sled Pull',
      ])
      const runs = workout.exercises.filter((ex) => ex.name === 'Running')
      expect(new Set(runs.map((r) => r.amountPerRound)).size).toBe(1)
      expect(runs[0].amountPerRound).toBe(500)
    })

    it('lists the three stations in race order with no wrap-around', () => {
      const names = (id: number) =>
        generateHyroxTransitionWorkout(
          makeOpts({ selectedHyroxExercise: HYROX_EXERCISES.find((ex) => ex.id === id)! })
        ).exercises.map((ex) => ex.name)
      expect(names(7)).toEqual(['Farmers Carry', 'Sandbag Lunges', 'Wall Balls'])
      expect(names(5)).toEqual(['Burpee Broad Jumps', 'Rowing', 'Farmers Carry'])
    })

    it('should return rest period information', () => {
      const workout = generateHyroxTransitionWorkout(makeOpts())

      expect(workout.restPeriodSeconds).toBeGreaterThanOrEqual(30)
      expect(workout.restPeriodSeconds).toBeLessThanOrEqual(120)
      expect(workout.totalTimeWithRest).toBeGreaterThanOrEqual(workout.totalTimeRound)
    })

    describe('strict transitions', () => {
      it('should use correct previous and next exercises for SkiErg (raceOrder 1, first)', () => {
        const skiErg = HYROX_EXERCISES[0] // id: 1, raceOrder: 1
        const workout = generateHyroxTransitionWorkout(makeOpts({ selectedHyroxExercise: skiErg }))

        const exerciseNames = workout.exercises.map((ex) => ex.name)
        expect(exerciseNames).toEqual(['SkiErg', 'Sled Push', 'Sled Pull'])
      })

      it('should use correct previous and next exercises for Farmers Carry (raceOrder 6)', () => {
        const farmersCarry = HYROX_EXERCISES[7] // id: 8, raceOrder: 6
        const workout = generateHyroxTransitionWorkout(
          makeOpts({ selectedHyroxExercise: farmersCarry })
        )

        const exerciseNames = workout.exercises.map((ex) => ex.name)
        // Farmers Carry (primary); prev is Rowing (raceOrder 5); next is Sandbag Lunges (raceOrder 7)
        expect(exerciseNames).toContain('Farmers Carry')
        expect(exerciseNames).toContain('Rowing') // Previous in race order
        expect(exerciseNames).toContain('Sandbag Lunges') // Next in race order
      })

      it('should use correct previous and next for middle exercise (Rowing, raceOrder 5)', () => {
        const rowing = HYROX_EXERCISES[4] // id: 5, raceOrder: 5
        const workout = generateHyroxTransitionWorkout(makeOpts({ selectedHyroxExercise: rowing }))

        const exerciseNames = workout.exercises.map((ex) => ex.name)
        // Rowing (primary); prev is Burpee Broad Jumps (raceOrder 4); next is Farmers Carry (raceOrder 6)
        expect(exerciseNames).toContain('Rowing')
        expect(exerciseNames).toContain('Burpee Broad Jumps') // Previous in race order
        expect(exerciseNames).toContain('Farmers Carry') // Next in race order
      })
    })

    describe('non-strict transitions', () => {
      it('should select random exercises that are not the primary', () => {
        const workout = generateHyroxTransitionWorkout(makeOpts({ strictTransitions: false }))

        // Should not contain primary exercise twice
        const primaryCount = workout.exercises.filter((ex) => ex.name === validExercise.name).length
        expect(primaryCount).toBe(1) // Only the primary exercise itself
      })
    })

    describe('input validation', () => {
      it('should throw error for null time box', () => {
        expect(() =>
          generateHyroxTransitionWorkout(makeOpts({ selectedTimeBox: null as unknown as TimeBox }))
        ).toThrow(WorkoutValidationError)
      })

      it('should throw error for null exercise', () => {
        expect(() =>
          generateHyroxTransitionWorkout(
            makeOpts({ selectedHyroxExercise: null as unknown as HyroxExercise })
          )
        ).toThrow(WorkoutValidationError)
      })

      it('should throw error for zero percentage race distance', () => {
        expect(() =>
          generateHyroxTransitionWorkout(makeOpts({ percentageRaceDistance: 0 }))
        ).toThrow(WorkoutValidationError)
      })

      it('should throw error for negative percentage race distance', () => {
        expect(() =>
          generateHyroxTransitionWorkout(makeOpts({ percentageRaceDistance: -0.5 }))
        ).toThrow(WorkoutValidationError)
      })

      it('should throw error for percentage race distance > 1.5', () => {
        expect(() =>
          generateHyroxTransitionWorkout(makeOpts({ percentageRaceDistance: 2.0 }))
        ).toThrow(WorkoutValidationError)
      })

      it('should accept percentage race distance at boundary (1.5)', () => {
        expect(() =>
          generateHyroxTransitionWorkout(makeOpts({ percentageRaceDistance: 1.5 }))
        ).not.toThrow()
      })

      it('should accept valid percentage race distance (0.1 - 1.5)', () => {
        const percentages = [0.1, 0.25, 0.5, 0.75, 1.0, 1.25, 1.5]
        percentages.forEach((pct) => {
          expect(() =>
            generateHyroxTransitionWorkout(makeOpts({ percentageRaceDistance: pct }))
          ).not.toThrow()
        })
      })
    })

    describe('primary exercise calculation', () => {
      it('should calculate primary exercise amount based on percentage', () => {
        const workout50 = generateHyroxTransitionWorkout(makeOpts({ percentageRaceDistance: 0.5 }))
        const workout100 = generateHyroxTransitionWorkout(makeOpts({ percentageRaceDistance: 1.0 }))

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

      it('has no float noise at any slider step for any station (IV-342)', () => {
        const sliderSteps: number[] = []
        for (let pct = 10; pct <= 150; pct += 5) sliderSteps.push(pct)
        const decimalPlaces = (n: number) => (String(n).split('.')[1] ?? '').length
        const failures: string[] = []

        for (const station of HYROX_EXERCISES) {
          for (const pct of sliderSteps) {
            const workout = generateHyroxTransitionWorkout(
              makeOpts({
                selectedHyroxExercise: station,
                percentageRaceDistance: pct / 100,
                running: true,
                rng: rngFromSeed(`iv342${station.id}${pct}`),
              })
            )
            for (const ex of workout.exercises) {
              const amount = ex.amountPerRound
              const ok = ex.unit === 'rep' ? Number.isInteger(amount) : decimalPlaces(amount) <= 1
              if (!ok) failures.push(`${station.name} @ ${pct}%: ${ex.name} = ${amount} ${ex.unit}`)
            }
          }
        }

        expect(failures).toEqual([])
      })

      it('rounds Sled Push at 55% and Wall Balls at 110% cleanly (IV-342)', () => {
        const sledPush = HYROX_EXERCISES.find((ex) => ex.name === 'Sled Push')!
        const wallBalls = HYROX_EXERCISES.find((ex) => ex.name === 'Wall Balls')!
        const sled = generateHyroxTransitionWorkout(
          makeOpts({ selectedHyroxExercise: sledPush, percentageRaceDistance: 0.55 })
        )
        const wb = generateHyroxTransitionWorkout(
          makeOpts({ selectedHyroxExercise: wallBalls, percentageRaceDistance: 1.1 })
        )
        expect(sled.exercises.find((ex) => ex.name === 'Sled Push')!.amountPerRound).toBe(27.5)
        expect(wb.exercises.find((ex) => ex.name === 'Wall Balls')!.amountPerRound).toBe(110)
      })
    })
  })

  describe('RACE_ORDERED_STATIONS guard', () => {
    it('should list all 8 stations in official race order ending with Wall Balls', () => {
      const names = RACE_ORDERED_STATIONS.map((ex) => ex.name)
      expect(names).toEqual([
        'SkiErg',
        'Sled Push',
        'Sled Pull',
        'Burpee Broad Jumps',
        'Rowing',
        'Farmers Carry',
        'Sandbag Lunges',
        'Wall Balls',
      ])
    })

    it('should preserve original id values (share-link stability)', () => {
      const idByName = Object.fromEntries(RACE_ORDERED_STATIONS.map((ex) => [ex.name, ex.id]))
      expect(idByName['SkiErg']).toBe(1)
      expect(idByName['Sled Push']).toBe(2)
      expect(idByName['Sled Pull']).toBe(3)
      expect(idByName['Burpee Broad Jumps']).toBe(4)
      expect(idByName['Rowing']).toBe(5)
      expect(idByName['Farmers Carry']).toBe(8)
      expect(idByName['Sandbag Lunges']).toBe(6)
      expect(idByName['Wall Balls']).toBe(7)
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
