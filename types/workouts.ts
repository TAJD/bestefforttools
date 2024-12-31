export type WorkoutFocus = 'total' | 'lower' | 'upper'
export type WorkoutType = 'couplet' | 'triplet' | 'totalreps'
export type ExerciseModality = 'time' | 'reps' | 'calories'
export type Equipment =
  | 'Dumbbell'
  | 'Kettlebell'
  | 'Barbell'
  | 'Body weight'
  | 'Assault bike'
  | 'Rower'
  | 'Ski-erg'
  | 'Medicine ball'
  | 'Roller'

export interface Exercise {
  name: string
  type: WorkoutFocus[]
  modality: ExerciseModality
  timePerStandardMeasure: number
  minUnits?: number
  maxUnits?: number
  icon: string // Changed from LucideIcon to string
  equipment?: Equipment
}

export interface TimeOption {
  value: number
  label: string
}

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
