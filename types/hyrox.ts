export type Unit = 'distance' | 'rep'

export interface HyroxExercise {
  id: number
  name: string
  timePerStandardMeasure: number
  unit: Unit
  standardMeasure: number
  competitionDistance: number
}

export interface SupplementaryExercise {
  id: number
  hyroxExerciseId: number
  name: string
  timePerStandardMeasure: number
  unit: Unit
}

export interface WorkoutParams {
  focusExercise: HyroxExercise
  includeRunning: boolean
  timePeriod: number // in minutes
  isDevelopment: boolean // true for development, false for transition
}

export interface WorkoutExercise {
  exercise: HyroxExercise | SupplementaryExercise
  units: number
  estimatedTime: number
  actualUnits: number // Added field for actual distance/reps
}

export interface GeneratedWorkout {
  rounds: number
  exercises: WorkoutExercise[]
  totalTime: number
}

export interface WorkoutSolution {
  rounds: number
  multipliers: number[]
  totalTime: number
  timeDeviation: number
  balanceScore: number
}

export interface DimensionedExercise {
  name: string
  amountPerRound: number
  unit: 'distance' | 'rep'
}

export interface TimeBox {
  value: number
  label: string
  max_rounds: number
}

export type HyroxWorkout = {
  selectedTimebox: TimeBox
  totalTimeRound: number
  exercises: DimensionedExercise[]
  rounds: number
}
