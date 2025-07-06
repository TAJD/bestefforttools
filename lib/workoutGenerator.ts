import { EXERCISES } from './workoutConstants'

import { Exercise, WorkoutMovement, WorkoutGenConfig, GeneratedWorkout } from '../types/workouts'

export function generateWorkout(config: WorkoutGenConfig): GeneratedWorkout {
  const selectUniqueExercises = (exercises: Exercise[], count: number) => {
    const available = [...exercises]
    const selected: Exercise[] = []

    while (selected.length < count && available.length > 0) {
      const index = Math.floor(Math.random() * available.length)
      selected.push(available[index])
      available.splice(index, 1)
    }

    return selected
  }

  // Update exercise filtering to include equipment
  const filterExercises = (exercises: Exercise[]) => {
    return exercises.filter(
      (ex) =>
        ex.type.includes(config.focus) &&
        (config.availableEquipment.length === 0 || // If no equipment selected, show all
          (ex.equipment &&
            (Array.isArray(ex.equipment)
              ? ex.equipment.some((eq) => config.availableEquipment.includes(eq))
              : config.availableEquipment.includes(ex.equipment))))
    )
  }

  if (config.type === '21-15-9') {
    const availableExercises = filterExercises(
      EXERCISES.filter((ex) => ex.modality === 'reps' && (ex.maxUnits || 20) >= 21)
    )

    // Select 2-3 exercises for 21-15-9 format
    const numExercises = Math.min(
      Math.floor(Math.random() * 2) + 2, // 2-3 exercises
      availableExercises.length
    )

    const selectedExercises = selectUniqueExercises(availableExercises, numExercises)

    // Create movements with fixed rep schemes: 21, 15, 9
    const movements: WorkoutMovement[] = selectedExercises.map((exercise) => ({
      exercise,
      units: 21, // Start with 21 reps per exercise
    }))

    // Calculate estimated time for all three rounds (21, 15, 9)
    const timePerRound21 = movements.reduce(
      (total, movement) => total + 21 * movement.exercise.timePerStandardMeasure,
      0
    )
    const timePerRound15 = movements.reduce(
      (total, movement) => total + 15 * movement.exercise.timePerStandardMeasure,
      0
    )
    const timePerRound9 = movements.reduce(
      (total, movement) => total + 9 * movement.exercise.timePerStandardMeasure,
      0
    )

    const estimatedTime = timePerRound21 + timePerRound15 + timePerRound9

    return {
      movements,
      rounds: 3, // Always 3 rounds for 21-15-9
      estimatedTime,
    }
  }

  if (config.type === 'totalreps') {
    const availableExercises = filterExercises(
      EXERCISES.filter((ex) => ex.modality === 'reps' || ex.modality === 'calories')
    )

    const numExercises = Math.min(
      Math.floor(Math.random() * 3) + 3, // 3-5 exercises
      availableExercises.length // but no more than available
    )

    const selectedExercises = selectUniqueExercises(availableExercises, numExercises)

    // Fix: Ensure reps add up exactly to target
    const baseRepsPerExercise = Math.floor(config.targetTime / selectedExercises.length)
    const remainingReps = config.targetTime % selectedExercises.length

    const movements: WorkoutMovement[] = selectedExercises.map((exercise, index) => ({
      exercise,
      // Add an extra rep to early exercises if there are remaining reps
      units: baseRepsPerExercise + (index < remainingReps ? 1 : 0),
    }))

    // Calculate estimated time
    const estimatedTime = movements.reduce(
      (total, movement) => total + movement.units * movement.exercise.timePerStandardMeasure,
      0
    )

    return {
      movements,
      rounds: 1, // Single round for total reps
      estimatedTime,
    }
  }

  // For couplet/triplet workouts
  const availableExercises = filterExercises(EXERCISES)

  // Check if we have enough exercises
  if (availableExercises.length === 0) {
    console.warn('No exercises found for focus:', config.focus)
    availableExercises.push(...EXERCISES)
  }

  const numExercises = config.type === 'couplet' ? 2 : 3
  const selectedExercises = selectUniqueExercises(
    availableExercises,
    Math.min(numExercises, availableExercises.length)
  )

  // Generate movements with random units (reps/cals)
  const movements: WorkoutMovement[] = selectedExercises.map((exercise) => ({
    exercise,
    units: Math.floor(
      Math.random() * ((exercise.maxUnits || 20) - (exercise.minUnits || 5)) +
        (exercise.minUnits || 5)
    ),
  }))

  // Calculate time per round
  const timePerRound = movements.reduce(
    (total, movement) => total + movement.units * movement.exercise.timePerStandardMeasure,
    0
  )

  // Calculate optimal number of rounds
  const rounds = Math.max(3, Math.floor(config.targetTime / timePerRound))

  // Estimate total time
  const estimatedTime = timePerRound * rounds

  return {
    movements,
    rounds,
    estimatedTime,
  }
}
