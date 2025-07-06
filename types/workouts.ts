export type WorkoutFocus = 'total' | 'lower' | 'upper'
export type WorkoutType = 'couplet' | 'triplet' | 'totalreps' | '21-15-9'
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
  | 'Bands'
  | 'Sandbag'

export interface Exercise {
  name: string
  type: WorkoutFocus[]
  modality: ExerciseModality
  timePerStandardMeasure: number
  minUnits?: number
  maxUnits?: number
  icon: string
  equipment?: Equipment | Equipment[]
}

export interface TimeOption {
  value: number
  label: string
}

export interface WorkoutGenConfig {
  focus: WorkoutFocus
  targetTime: number // in seconds
  type: WorkoutType
  availableEquipment: Equipment[]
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
