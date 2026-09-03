export type Unit = 'distance' | 'rep'

export interface HyroxExercise {
  id: number
  name: string
  /** Position in the official HYROX race sequence (1 = SkiErg … 8 = Wall Balls). */
  raceOrder: number
  timePerStandardMeasure: number
  unit: Unit
  standardMeasure: number
  competitionDistance: number
  wodRoundBase?: number
  upperLimit: number // number of standardMeasures in a single session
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
  timePeriod: number
  isDevelopment: boolean
}

export interface WorkoutExercise {
  exercise: HyroxExercise | SupplementaryExercise
  units: number
  estimatedTime: number
  actualUnits: number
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
  /** Generation the GA early-stopped at; undefined if it ran to max_generations. */
  convergedAtGeneration?: number
  /** True when the GA hit an early-stopping criterion; false when it exhausted max_generations. */
  converged: boolean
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
  totalTimeRound: number
  exercises: DimensionedExercise[]
  rounds: number
  restPeriodSeconds: number
  totalTimeWithRest: number
}

// ---------------- Hyrox WOD mode (discipline-practice generator) ---------------- //

export type HyroxWodFormat = 'amrap' | 'emom' | '21-15-9' | 'intervals'

export interface HyroxWodPrescription {
  name: string
  amount: number
  unit: Unit
}

export interface HyroxWodAmrap {
  format: 'amrap'
  durationMinutes: number
  prescriptions: HyroxWodPrescription[]
}

export interface HyroxWodEmom {
  format: 'emom'
  totalMinutes: number
  intervalSeconds: number
  rotation: HyroxWodPrescription[]
}

export interface HyroxWod215Round {
  reps: number
  prescriptions: HyroxWodPrescription[]
}

export interface HyroxWod215 {
  format: '21-15-9'
  rounds: HyroxWod215Round[]
}

export interface HyroxWodIntervals {
  format: 'intervals'
  workSeconds: number
  restSeconds: number
  totalRounds: number
  rotation: HyroxWodPrescription[]
}

export type HyroxWodWorkout = HyroxWodAmrap | HyroxWodEmom | HyroxWod215 | HyroxWodIntervals
