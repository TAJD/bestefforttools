import { Dumbbell, ArrowDownUp, Waves, Bike, MountainSnow } from 'lucide-react'
import { LucideIcon } from 'lucide-react'

export type WorkoutFocus = 'total' | 'lower' | 'upper'
export type WorkoutType = 'couplet' | 'triplet' | 'totalreps'
export type ExerciseModality = 'time' | 'reps' | 'calories'
export type Equipment =
  | 'Dumbbell'
  | 'Kettlebell'
  | 'Barbell'
  | 'Body weight'
  | 'Assualt bike'
  | 'Rower'
  | 'Ski-erg'
  | 'Medicine ball'
  | 'Roller'

export interface Exercise {
  name: string
  type: WorkoutFocus[]
  modality: ExerciseModality
  timePerUnit: number
  minUnits?: number
  maxUnits?: number
  icon: LucideIcon
  equipment?: Equipment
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
  equipmentOptions: [
    { value: 'Body weight', label: 'Body Weight' },
    { value: 'Dumbbell', label: 'Dumbbells' },
    { value: 'Kettlebell', label: 'Kettlebells' },
    { value: 'Barbell', label: 'Barbells' },
    { value: 'Assualt bike', label: 'Assault Bike' },
    { value: 'Rower', label: 'Rower' },
    { value: 'Ski-erg', label: 'Ski Erg' },
    { value: 'Medicine ball', label: 'Medicine Ball' },
    { value: 'Roller', label: 'Roller' },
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
    equipment: 'Body weight',
  },
  {
    name: 'Bicep Curls',
    type: ['upper'],
    modality: 'reps',
    timePerUnit: 2,
    minUnits: 8,
    maxUnits: 20,
    icon: Dumbbell,
    equipment: 'Dumbbell',
  },
  {
    name: 'Squats',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerUnit: 2,
    minUnits: 10,
    maxUnits: 30,
    icon: Dumbbell,
    equipment: 'Dumbbell',
  },
  {
    name: 'Burpees',
    type: ['total', 'upper', 'lower'],
    modality: 'reps',
    timePerUnit: 8,
    minUnits: 5,
    maxUnits: 15,
    icon: ArrowDownUp,
    equipment: 'Body weight',
  },
  {
    name: 'Rower',
    type: ['total', 'upper', 'lower'],
    modality: 'calories',
    timePerUnit: 6,
    minUnits: 8,
    maxUnits: 20,
    icon: Waves,
    equipment: 'Rower',
  },
  {
    name: 'Assualt Bike',
    type: ['total', 'upper', 'lower'],
    modality: 'calories',
    timePerUnit: 5,
    minUnits: 8,
    maxUnits: 20,
    icon: Bike,
    equipment: 'Assualt bike',
  },
  {
    name: 'Ski-erg',
    type: ['total', 'upper'],
    modality: 'calories',
    timePerUnit: 5,
    minUnits: 8,
    maxUnits: 20,
    icon: MountainSnow,
    equipment: 'Ski-erg',
  },
  {
    name: 'Kettlebell Swings',
    type: ['total', 'upper', 'lower'],
    modality: 'reps',
    timePerUnit: 4,
    minUnits: 6,
    maxUnits: 12,
    icon: Dumbbell,
    equipment: 'Kettlebell',
  },
  {
    name: 'Box Jumps',
    type: ['total', 'lower'],
    modality: 'reps',
    timePerUnit: 5,
    minUnits: 5,
    maxUnits: 15,
    icon: ArrowDownUp,
    equipment: 'Body weight',
  },
  {
    name: 'Wall Balls',
    type: ['total', 'lower'],
    modality: 'reps',
    timePerUnit: 4,
    minUnits: 5,
    maxUnits: 15,
    icon: ArrowDownUp,
    equipment: 'Medicine ball',
  },
  {
    name: 'Dumbbell Snatch',
    type: ['upper', 'total'],
    modality: 'reps',
    timePerUnit: 3,
    minUnits: 5,
    maxUnits: 15,
    icon: Dumbbell,
    equipment: 'Dumbbell',
  },
  {
    name: 'Lunges',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerUnit: 3,
    minUnits: 10,
    maxUnits: 20,
    icon: ArrowDownUp,
    equipment: 'Body weight',
  },
  {
    name: 'Kettlebell cleans',
    type: ['upper', 'total'],
    modality: 'reps',
    timePerUnit: 3,
    minUnits: 5,
    maxUnits: 8,
    icon: Dumbbell,
    equipment: 'Kettlebell',
  },
  {
    name: 'Goblet Squats',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerUnit: 4,
    minUnits: 5,
    maxUnits: 12,
    icon: Dumbbell,
    equipment: 'Kettlebell',
  },
  {
    name: 'Roll outs',
    type: ['upper', 'total', 'lower'],
    modality: 'reps',
    timePerUnit: 10,
    minUnits: 2,
    maxUnits: 5,
    icon: ArrowDownUp,
    equipment: 'Roller',
  },
  {
    name: 'Rows',
    type: ['upper'],
    modality: 'reps',
    timePerUnit: 3,
    minUnits: 5,
    maxUnits: 12,
    icon: Dumbbell,
    equipment: 'Dumbbell',
  },
  {
    name: 'Push Press',
    type: ['upper'],
    modality: 'reps',
    timePerUnit: 3,
    minUnits: 5,
    maxUnits: 12,
    icon: Dumbbell,
    equipment: 'Dumbbell',
  },
  {
    name: 'Deadlifts',
    type: ['lower', 'total'],
    modality: 'reps',
    timePerUnit: 4,
    minUnits: 5,
    maxUnits: 12,
    icon: Dumbbell,
    equipment: 'Dumbbell',
  },
  {
    name: 'Thrusters',
    type: ['total', 'upper', 'lower'],
    modality: 'reps',
    timePerUnit: 4,
    minUnits: 5,
    maxUnits: 12,
    icon: Dumbbell,
    equipment: 'Dumbbell',
  },
  {
    name: 'Mountain climbers',
    type: ['total'],
    modality: 'reps',
    timePerUnit: 2,
    minUnits: 10,
    maxUnits: 20,
    icon: ArrowDownUp,
    equipment: 'Body weight',
  },
]

export interface WorkoutGenConfig {
  focus: WorkoutFocus
  targetTime: number // in seconds
  type: WorkoutType
  availableEquipment: Equipment[] // Add this line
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

  // Update exercise filtering to include equipment
  const filterExercises = (exercises: Exercise[]) => {
    return exercises.filter(
      (ex) =>
        ex.type.includes(config.focus) &&
        (config.availableEquipment.length === 0 || // If no equipment selected, show all
          (ex.equipment && config.availableEquipment.includes(ex.equipment)))
    )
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
