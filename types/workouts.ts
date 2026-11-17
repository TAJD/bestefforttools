export type WorkoutFocus = 'total' | 'lower' | 'upper'
export type WorkoutType =
  | 'couplet'
  | 'triplet'
  | 'totalreps'
  | '21-15-9'
  | 'emom'
  | 'chipper'
  | 'ladder'
  | 'deathby'
  | 'everyx'

export type WorkoutScheme =
  | { kind: 'ladder'; rungs: number[] }
  | { kind: 'deathby'; increment: number }
  | { kind: 'everyx'; intervalSeconds: number }
export type LadderShape = 'up' | 'down' | 'pyramid'
export interface FormatOptions {
  ladderShape?: LadderShape
  deathByIncrement?: number
  everyXMinutes?: number
}
export type EmomMode = 'single' | 'alternating' | 'combo'
export type ExerciseModality = 'time' | 'reps' | 'calories'
export type IntensityTier = 'heavy' | 'medium' | 'light'
export type InjuryFlag = 'knee' | 'back' | 'shoulder' | 'wrist' | 'ankle'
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
  | 'Box'

export interface Exercise {
  name: string
  type: WorkoutFocus[]
  modality: ExerciseModality
  /** Seconds taken to complete one unit of the exercise's modality (one rep, one cal, or one second of time). */
  timePerStandardMeasure: number
  minUnits?: number
  maxUnits?: number
  icon: string
  equipment?: Equipment | Equipment[]
  /** Default intensity tier for built-in scaling. Defaults to 'medium' when absent. */
  intensityTier?: IntensityTier
  /** Movements that aggravate these joints/regions. Used by the injury-flag filter. */
  contraindications?: InjuryFlag[]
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
  formatOptions?: FormatOptions
  /** EMOM-only: how pairs/single movements are arranged across minutes. */
  emomMode?: EmomMode
  /** EMOM-only: minutes per round (1, 2, or 3). Defaults to 1. */
  emomIntervalMinutes?: number
  /** EMOM-only: total workout duration in minutes. Defaults to 10. */
  emomTotalMinutes?: number
  /**
   * Random number source. Defaults to Math.random. Pass a seeded PRNG
   * (see lib/seededRng.ts) to get reproducible workouts for a given config
   * + seed combination.
   */
  rng?: () => number
  /**
   * Sparse array of movements to preserve at specific indices (pin/lock).
   * Each entry is either a movement (locked) or undefined (re-roll). Honored
   * for couplet/triplet/21-15-9; ignored for totalreps (rep redistribution
   * isn't trivially compatible) and emom (schedule shape coupling).
   */
  lockedMovements?: (WorkoutMovement | undefined)[]
  /** Restrict pool to this intensity tier. When absent, all tiers are eligible. */
  intensityTier?: IntensityTier
  /** Exclude exercises whose contraindications intersect this list. */
  injuryFlags?: InjuryFlag[]
  /** Names to bias toward (favorites). Multiplies sampling weight. */
  favoriteNames?: string[]
  /** Names to exclude entirely (banned). */
  bannedNames?: string[]
  /** Progressive-overload bump (e.g. 0.025 = +2.5%). Applied to non-locked rep/calorie units. */
  overloadFactor?: number
}

export interface WorkoutMovement {
  exercise: Exercise
  units: number
}

export interface GeneratedWorkout {
  movements: WorkoutMovement[]
  rounds: number
  estimatedTime: number
  scheme?: WorkoutScheme
  /** Present when type === 'emom'. */
  emom?: GeneratedEmom
}

export interface GeneratedEmom {
  mode: EmomMode
  intervalSeconds: number
  totalMinutes: number
  /** Ordered list of what to do at the top of each interval. */
  schedule: WorkoutMovement[][]
}
