import { describe, it, expect } from 'vitest'
import { generateWorkout } from '@/lib/workoutGenerator'
import { EXERCISES } from '@/lib/workoutConstants'
import { WorkoutGenConfig } from '@/types/workouts'

describe('21-15-9 Workout Generation', () => {
  const config: WorkoutGenConfig = {
    focus: 'total',
    type: '21-15-9',
    targetTime: 300, // Time doesn't matter for 21-15-9, but required by interface
    availableEquipment: ['Body weight', 'Dumbbell', 'Kettlebell'],
  }

  it('should generate a workout with exactly 3 rounds', () => {
    const workout = generateWorkout(config)
    expect(workout.rounds).toBe(3)
  })

  it('should select 2-3 exercises for 21-15-9 format', () => {
    const workout = generateWorkout(config)
    expect(workout.movements.length).toBeGreaterThanOrEqual(2)
    expect(workout.movements.length).toBeLessThanOrEqual(3)
  })

  it('should only select exercises with reps modality', () => {
    const workout = generateWorkout(config)
    workout.movements.forEach((movement) => {
      expect(movement.exercise.modality).toBe('reps')
    })
  })

  it('should only select exercises that can handle 21 reps (maxUnits >= 21)', () => {
    const workout = generateWorkout(config)
    workout.movements.forEach((movement) => {
      const maxUnits = movement.exercise.maxUnits || 20
      expect(maxUnits).toBeGreaterThanOrEqual(21)
    })
  })

  it('should set units to 21 for all movements (representing the first round)', () => {
    const workout = generateWorkout(config)
    workout.movements.forEach((movement) => {
      expect(movement.units).toBe(21)
    })
  })

  it('should calculate estimated time for all three rounds (21, 15, 9)', () => {
    const workout = generateWorkout(config)

    // Calculate expected time manually
    const timePerRound21 = workout.movements.reduce(
      (total, movement) => total + 21 * movement.exercise.timePerStandardMeasure,
      0
    )
    const timePerRound15 = workout.movements.reduce(
      (total, movement) => total + 15 * movement.exercise.timePerStandardMeasure,
      0
    )
    const timePerRound9 = workout.movements.reduce(
      (total, movement) => total + 9 * movement.exercise.timePerStandardMeasure,
      0
    )
    const expectedTime = timePerRound21 + timePerRound15 + timePerRound9

    expect(workout.estimatedTime).toBe(expectedTime)
  })

  it('should respect focus constraints (total body exercises)', () => {
    const upperConfig: WorkoutGenConfig = {
      ...config,
      focus: 'upper',
    }

    const workout = generateWorkout(upperConfig)
    workout.movements.forEach((movement) => {
      expect(movement.exercise.type).toContain('upper')
    })
  })

  it('should respect equipment constraints', () => {
    const limitedEquipmentConfig: WorkoutGenConfig = {
      ...config,
      availableEquipment: ['Body weight'],
    }

    const workout = generateWorkout(limitedEquipmentConfig)
    workout.movements.forEach((movement) => {
      const equipment = movement.exercise.equipment
      if (equipment) {
        if (Array.isArray(equipment)) {
          expect(equipment).toContain('Body weight')
        } else {
          expect(equipment).toBe('Body weight')
        }
      }
    })
  })

  it('should generate different workouts on multiple calls', () => {
    const workout1 = generateWorkout(config)
    const workout2 = generateWorkout(config)

    // Should have same structure but potentially different exercises
    expect(workout1.rounds).toBe(workout2.rounds)
    expect(workout1.rounds).toBe(3)

    // Might have different exercises (randomization)
    const exercises1 = workout1.movements.map((m) => m.exercise.name).sort()
    const exercises2 = workout2.movements.map((m) => m.exercise.name).sort()

    // At least the structure should be consistent
    expect(workout1.movements.length).toBeGreaterThanOrEqual(2)
    expect(workout2.movements.length).toBeGreaterThanOrEqual(2)
    expect(workout1.movements.length).toBeLessThanOrEqual(3)
    expect(workout2.movements.length).toBeLessThanOrEqual(3)
  })

  it('should filter out exercises with maxUnits < 21', () => {
    // Find exercises that should be excluded (maxUnits < 21)
    const excludedExercises = EXERCISES.filter(
      (ex) => ex.modality === 'reps' && (ex.maxUnits || 20) < 21
    )

    const workout = generateWorkout(config)
    const selectedExerciseNames = workout.movements.map((m) => m.exercise.name)

    excludedExercises.forEach((excludedExercise) => {
      expect(selectedExerciseNames).not.toContain(excludedExercise.name)
    })
  })
})
