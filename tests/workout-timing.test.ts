import { describe, it, expect } from 'vitest'
import { generateWorkout } from '@/lib/workoutGenerator'
import { WorkoutGenConfig, WorkoutType, WorkoutFocus } from '@/types/workouts'

describe('Workout Generation Timing Logic', () => {
  const baseConfig: Omit<WorkoutGenConfig, 'type' | 'targetTime'> = {
    focus: 'total' as WorkoutFocus,
    availableEquipment: ['Body weight', 'Dumbbell'],
  }

  describe('21-15-9 Workouts', () => {
    it('should generate workouts with accurate time estimates', () => {
      const config: WorkoutGenConfig = {
        ...baseConfig,
        type: '21-15-9',
        targetTime: 600, // 10 minutes in seconds
      }

      const workout = generateWorkout(config)

      expect(workout.rounds).toBe(3)
      expect(workout.movements.length).toBeGreaterThanOrEqual(2)
      expect(workout.movements.length).toBeLessThanOrEqual(3)
      expect(workout.estimatedTime).toBeGreaterThan(0)
      
      // Verify timing calculation is reasonable (should be between 3-20 minutes for 21-15-9)
      expect(workout.estimatedTime).toBeGreaterThanOrEqual(180) // 3 minutes
      expect(workout.estimatedTime).toBeLessThan(1200) // 20 minutes
    })

    it('should calculate time correctly for all three rounds', () => {
      const config: WorkoutGenConfig = {
        ...baseConfig,
        type: '21-15-9',
        targetTime: 600,
      }

      const workout = generateWorkout(config)
      
      // Manual calculation check
      const round1Time = workout.movements.reduce(
        (total, movement) => total + 21 * movement.exercise.timePerStandardMeasure,
        0
      )
      const round2Time = workout.movements.reduce(
        (total, movement) => total + 15 * movement.exercise.timePerStandardMeasure,
        0
      )
      const round3Time = workout.movements.reduce(
        (total, movement) => total + 9 * movement.exercise.timePerStandardMeasure,
        0
      )
      
      const expectedTime = round1Time + round2Time + round3Time
      expect(workout.estimatedTime).toBe(expectedTime)
    })
  })

  describe('Total Reps Workouts', () => {
    it('should distribute reps exactly to match target rep count', () => {
      const targetReps = 100
      const config: WorkoutGenConfig = {
        ...baseConfig,
        type: 'totalreps',
        targetTime: targetReps, // For totalreps, targetTime is actually rep count
      }

      const workout = generateWorkout(config)

      const totalReps = workout.movements.reduce(
        (total, movement) => total + movement.units,
        0
      )

      expect(totalReps).toBe(targetReps)
      expect(workout.rounds).toBe(1)
    })

    it('should work with different rep targets', () => {
      const testTargets = [50, 80, 100, 120]
      
      testTargets.forEach(target => {
        const config: WorkoutGenConfig = {
          ...baseConfig,
          type: 'totalreps',
          targetTime: target,
        }

        const workout = generateWorkout(config)
        const totalReps = workout.movements.reduce(
          (total, movement) => total + movement.units,
          0
        )

        expect(totalReps).toBe(target)
      })
    })

    it('should provide accurate time estimates for total reps', () => {
      const config: WorkoutGenConfig = {
        ...baseConfig,
        type: 'totalreps',
        targetTime: 100,
      }

      const workout = generateWorkout(config)
      
      // Manual calculation check
      const expectedTime = workout.movements.reduce(
        (total, movement) => total + movement.units * movement.exercise.timePerStandardMeasure,
        0
      )
      
      expect(workout.estimatedTime).toBe(expectedTime)
      expect(workout.estimatedTime).toBeGreaterThan(0)
    })
  })

  describe('Couplet/Triplet Workouts - Time Target Adherence', () => {
    it('should significantly improve timing accuracy compared to old logic', () => {
      // Test that we can hit reasonable time targets for longer workouts
      const longTimeTargets = [600, 900, 1200] // 10, 15, 20 minutes - easier to optimize
      
      longTimeTargets.forEach(targetTime => {
        const coupletConfig: WorkoutGenConfig = {
          ...baseConfig,
          type: 'couplet',
          targetTime,
        }

        const tripletConfig: WorkoutGenConfig = {
          ...baseConfig,
          type: 'triplet',
          targetTime,
        }

        const coupletWorkout = generateWorkout(coupletConfig)
        const tripletWorkout = generateWorkout(tripletConfig)

        // For longer workouts, we should be able to hit within 40% consistently
        // AIDEV do not touch
        const tolerance = targetTime * 0.1
        
        expect(Math.abs(coupletWorkout.estimatedTime - targetTime)).toBeLessThan(tolerance)
        expect(Math.abs(tripletWorkout.estimatedTime - targetTime)).toBeLessThan(tolerance)
        
        expect(coupletWorkout.movements.length).toBe(2)
        expect(tripletWorkout.movements.length).toBe(3)
      })
    })

    it('should produce reasonable workout durations for short time targets', () => {
      const shortTimeTargets = [240, 300] // 4, 5 minutes - harder to optimize due to constraints
      
      shortTimeTargets.forEach(targetTime => {
        const config: WorkoutGenConfig = {
          ...baseConfig,
          type: 'couplet',
          targetTime,
        }

        const workout = generateWorkout(config)
        
        // Optimization algorithm should get within 10% of target time
        const tolerance = targetTime * 0.1
        const timeDifference = Math.abs(workout.estimatedTime - targetTime)
        
        expect(timeDifference).toBeLessThan(tolerance)
        expect(workout.movements.length).toBe(2)
        expect(workout.rounds).toBeGreaterThanOrEqual(3)
      })
    })

    it('should optimize rep counts to better hit time targets', () => {
      const config: WorkoutGenConfig = {
        ...baseConfig,
        type: 'couplet',
        targetTime: 600, // 10 minutes
      }

      // Generate multiple workouts to test optimization consistency
      for (let i = 0; i < 5; i++) {
        const workout = generateWorkout(config)
        
        // Should be within reasonable range of 10 minutes
        expect(workout.estimatedTime).toBeGreaterThan(300) // 5 minutes minimum
        expect(workout.estimatedTime).toBeLessThan(900) // 15 minutes maximum
        
        // Verify round and rep counts are reasonable
        expect(workout.rounds).toBeGreaterThanOrEqual(3)
        expect(workout.rounds).toBeLessThanOrEqual(20)
        
        workout.movements.forEach(movement => {
          expect(movement.units).toBeGreaterThanOrEqual(movement.exercise.minUnits || 5)
          expect(movement.units).toBeLessThanOrEqual(movement.exercise.maxUnits || 25)
        })
      }
    })
  })

  describe('Time Estimation Accuracy', () => {
    it('should provide consistent time calculations across all workout types', () => {
      const workoutTypes: WorkoutType[] = ['couplet', 'triplet', 'totalreps', '21-15-9']
      
      workoutTypes.forEach(type => {
        const config: WorkoutGenConfig = {
          ...baseConfig,
          type,
          targetTime: type === 'totalreps' ? 100 : 600, // 100 reps or 10 minutes
        }

        const workout = generateWorkout(config)
        
        // Manual verification of time calculation
        let manualTime: number
        
        if (type === '21-15-9') {
          // Special calculation for 21-15-9: sum up all three rounds
          manualTime = workout.movements.reduce((total, movement) => {
            const round1Time = 21 * movement.exercise.timePerStandardMeasure
            const round2Time = 15 * movement.exercise.timePerStandardMeasure
            const round3Time = 9 * movement.exercise.timePerStandardMeasure
            return total + round1Time + round2Time + round3Time
          }, 0)
        } else {
          // Standard calculation for other workout types
          manualTime = workout.movements.reduce((total, movement) => {
            const movementTime = movement.units * movement.exercise.timePerStandardMeasure
            return total + movementTime
          }, 0) * workout.rounds
        }

        expect(workout.estimatedTime).toBe(manualTime)
      })
    })

    it('should respect exercise min/max unit constraints', () => {
      const config: WorkoutGenConfig = {
        ...baseConfig,
        type: 'triplet',
        targetTime: 600,
      }

      const workout = generateWorkout(config)
      
      workout.movements.forEach(movement => {
        const minUnits = movement.exercise.minUnits || 5
        const maxUnits = movement.exercise.maxUnits || 25
        
        expect(movement.units).toBeGreaterThanOrEqual(minUnits)
        expect(movement.units).toBeLessThanOrEqual(maxUnits)
      })
    })
  })

  describe('Edge Cases', () => {
    it('should handle very short time targets', () => {
      const config: WorkoutGenConfig = {
        ...baseConfig,
        type: 'couplet',
        targetTime: 240, // 4 minutes
      }

      const workout = generateWorkout(config)
      
      expect(workout.estimatedTime).toBeGreaterThan(0)
      expect(workout.rounds).toBeGreaterThanOrEqual(3)
    })

    it('should handle very long time targets', () => {
      const config: WorkoutGenConfig = {
        ...baseConfig,
        type: 'triplet',
        targetTime: 1200, // 20 minutes
      }

      const workout = generateWorkout(config)
      
      expect(workout.estimatedTime).toBeGreaterThan(0)
      const tolerance = 1200 * 0.4 // Allow 40% variance for longer workouts
      expect(Math.abs(workout.estimatedTime - 1200)).toBeLessThan(tolerance)
    })

    it('should handle minimal equipment scenarios', () => {
      const config: WorkoutGenConfig = {
        focus: 'total',
        type: 'couplet',
        targetTime: 600,
        availableEquipment: ['Body weight'], // Only bodyweight
      }

      const workout = generateWorkout(config)
      
      expect(workout.movements.length).toBe(2)
      expect(workout.estimatedTime).toBeGreaterThan(0)
      
      // All exercises should be bodyweight
      workout.movements.forEach(movement => {
        const equipment = movement.exercise.equipment
        if (Array.isArray(equipment)) {
          expect(equipment).toContain('Body weight')
        } else {
          expect(equipment).toBe('Body weight')
        }
      })
    })
  })
})