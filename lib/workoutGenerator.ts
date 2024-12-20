import { Dumbbell, ArrowDownUp, Waves, Bike, MountainSnow } from 'lucide-react'
import { LucideIcon } from 'lucide-react'

export type WorkoutFocus = 'total' | 'lower' | 'upper'
export type WorkoutType = 'couplet' | 'triplet' | 'totalreps'
export type ExerciseModality = 'time' | 'reps' | 'calories'

export interface Exercise {
  name: string
  type: WorkoutFocus[]
  modality: ExerciseModality
  timePerUnit: number // seconds per rep/calorie
  minUnits?: number // minimum reps/cals
  maxUnits?: number // maximum reps/cals
  icon: LucideIcon // Add icon field
}

export interface TimeOption {
  value: number
  label: string
}

export const WORKOUT_CONFIG = {
  focusOptions: [
    { value: 'total', label: 'Total Body' },
    { value: 'upper', label: 'Upper Body' },
    { value: 'lower', label: 'Lower Body' },
  ],
  typeOptions: [
    { value: 'couplet', label: 'Couplet (2 movements)' },
    { value: 'triplet', label: 'Triplet (3 movements)' },
    { value: 'totalreps', label: 'Total Rep Goal' },
  ],
  timeOptions: Array.from({ length: 5 }, (_, i) => ({
    value: i + 4, // Starts at 4, ends at 8
    label: `${i + 4} minutes ${i + 4 === 4 ? '(quick)' : i + 4 === 6 ? '(moderate)' : i + 4 === 8 ? '(long)' : ''}`,
  })),
  totalRepsOptions: [
    { value: 50, label: '50 reps' },
    { value: 80, label: '80 reps' },
    { value: 100, label: '100 reps' },
    { value: 120, label: '120 reps' },
  ],
} as const

export const EXERCISES: Exercise[] = [
  {
    name: 'Push-ups',
    type: ['upper', 'total'],
    modality: 'reps',
    timePerUnit: 2,
    minUnits: 5,
    maxUnits: 20,
    icon: ArrowDownUp,
  },
  {
    name: 'Bicep Curls',
    type: ['upper'],
    modality: 'reps',
    timePerUnit: 2,
    minUnits: 8,
    maxUnits: 20,
    icon: Dumbbell,
  },
  {
    name: 'Air Squats',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerUnit: 2,
    minUnits: 10,
    maxUnits: 30,
    icon: Dumbbell,
  },
  {
    name: 'Burpees',
    type: ['total', 'upper', 'lower'],
    modality: 'reps',
    timePerUnit: 8,
    minUnits: 5,
    maxUnits: 15,
    icon: ArrowDownUp,
  },
  {
    name: 'Rower',
    type: ['total', 'upper', 'lower'],
    modality: 'calories',
    timePerUnit: 6,
    minUnits: 8,
    maxUnits: 20,
    icon: Waves,
  },
  {
    name: 'Assualt Bike',
    type: ['total', 'upper', 'lower'],
    modality: 'calories',
    timePerUnit: 5,
    minUnits: 8,
    maxUnits: 20,
    icon: Bike,
  },
  {
    name: 'Ski-erg',
    type: ['total', 'upper'],
    modality: 'calories',
    timePerUnit: 5,
    minUnits: 8,
    maxUnits: 20,
    icon: MountainSnow,
  },
  {
    name: 'Kettlebell Swings',
    type: ['total', 'upper', 'lower'],
    modality: 'reps',
    timePerUnit: 4,
    minUnits: 6,
    maxUnits: 12,
    icon: Dumbbell,
  },
  {
    name: 'Box Jumps',
    type: ['total', 'lower'],
    modality: 'reps',
    timePerUnit: 5,
    minUnits: 5,
    maxUnits: 15,
    icon: ArrowDownUp,
  },
  {
    name: 'Wall Balls',
    type: ['total', 'lower'],
    modality: 'reps',
    timePerUnit: 4,
    minUnits: 5,
    maxUnits: 15,
    icon: ArrowDownUp,
  },
  {
    name: 'Dumbbell Snatch',
    type: ['upper', 'total'],
    modality: 'reps',
    timePerUnit: 3,
    minUnits: 5,
    maxUnits: 15,
    icon: Dumbbell,
  },
  {
    name: 'Lunges',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerUnit: 3,
    minUnits: 10,
    maxUnits: 20,
    icon: ArrowDownUp,
  },
  {
    name: 'Kettlebell cleans',
    type: ['upper', 'total'],
    modality: 'reps',
    timePerUnit: 3,
    minUnits: 5,
    maxUnits: 8,
    icon: Dumbbell,
  },
  {
    name: 'Goblet Squats',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerUnit: 4,
    minUnits: 5,
    maxUnits: 12,
    icon: Dumbbell,
  },
]

export interface WorkoutGenConfig {
  focus: WorkoutFocus
  targetTime: number // in seconds
  type: WorkoutType
}

export interface WorkoutMovement {
  exercise: Exercise
  units: number
}

export interface GeneratedWorkout {
  movements: WorkoutMovement[]
  rounds: number
  estimatedTime: number
}

export function generateWorkout(config: WorkoutGenConfig): GeneratedWorkout {
  // Helper function to safely select exercises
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

  if (config.type === 'totalreps') {
    const availableExercises = EXERCISES.filter(
      (ex) =>
        ex.type.includes(config.focus) && (ex.modality === 'reps' || ex.modality === 'calories')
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
      (total, movement) => total + movement.units * movement.exercise.timePerUnit,
      0
    )

    return {
      movements,
      rounds: 1, // Single round for total reps
      estimatedTime,
    }
  }

  // For couplet/triplet workouts
  const availableExercises = EXERCISES.filter((ex) => ex.type.includes(config.focus))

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
    (total, movement) => total + movement.units * movement.exercise.timePerUnit,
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
