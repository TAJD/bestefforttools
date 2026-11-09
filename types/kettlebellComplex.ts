export type BellPosition = 'ground' | 'hang' | 'rack' | 'overhead'

/**
 * Swing, clean, snatch and high pull are one hip drive at four heights.
 * Counting movement names instead of drive patterns hides that the posterior
 * chain is being loaded four times.
 */
export type DrivePattern = 'ballistic' | 'press' | 'squat' | 'grind'

/** The spec's vocabulary is roughly position x action rather than a flat list. */
export type MovementAction =
  'transition' | 'squat' | 'lunge' | 'hinge' | 'pull' | 'rotation' | 'core'

/**
 * `ballistic` covers every hip-driven movement, including the cleans and
 * snatches that are the only way to get the bell above hang — excluding it
 * leaves no legal complex. `ballistic-loop` is the subset a user can actually
 * switch off: swings and high pulls.
 */
export type MovementTag =
  'overhead' | 'ballistic' | 'ballistic-loop' | 'high-grip' | 'lunge' | 'core'

export type RepScheme = 'descending' | 'flat' | 'ascending'

export type BellCount = 'single' | 'double'

export interface TrailPoint {
  position: BellPosition
  stepIndex: number | null
}

/**
 * The movement pattern a movement belongs to. A complex holds at most one
 * movement per group, and figurehead mode shows only the group name.
 */
export type MovementGroup =
  | 'Deadlift'
  | 'Hip thrust'
  | 'Clean'
  | 'Snatch'
  | 'Press'
  | 'Thruster'
  | 'Swing'
  | 'High pull'
  | 'Row'
  | 'Lunge'
  | 'Squat'
  | 'Good morning'
  | 'Halo'
  | 'Overhead squat'
  | 'Overhead lunge'
  | 'Windmill'
  | 'Get-up'

export interface ComplexMovement {
  id: string
  name: string
  from: BellPosition
  to: BellPosition
  drive: DrivePattern
  action: MovementAction
  group: MovementGroup
  /** Kept in main-lifts mode: one per group and starting position (dead and swing clean both count). */
  figurehead?: boolean
  /** 1-3; 3 counts as high-grip for the consecutive-grip constraint. */
  gripCost: 1 | 2 | 3
  technicalDemand: 0 | 1 | 2 | 3
  /** Cost per rep. */
  relativeCostPerUnit: number
  doublesCompatible: boolean
  /** Needs two bells (double windmill); never offered to a single-bell complex. */
  doublesOnly?: boolean
  /** Coaching note shown under the movement in the sequence. */
  cue?: string
  /** Name override when two bells are used (suitcase lunge -> farmer lunge). */
  doublesName?: string
}

export interface ComplexGenConfig {
  bells: BellCount
  length: number
  /** Reps for the first movement; the scheme walks up or down from here. */
  baseReps: number
  repScheme: RepScheme
  exclude?: MovementTag[]
  bannedIds?: string[]
  /** Draw from every variant; otherwise only figureheads, shown by group name. */
  variations?: boolean
  /**
   * Defaults to Math.random. Pass a seeded PRNG (see lib/seededRng.ts) for
   * reproducible complexes and deterministic tests.
   */
  rng?: () => number
}

export interface PrescribedMovement {
  movement: ComplexMovement
  displayName: string
  /**
   * Position the bell is lowered to before this movement starts, or null when
   * it already finished there. The spec auto-inserts down-transitions; naming
   * them is what stops the sequence reading as a machine-made bell drop.
   */
  descendTo: BellPosition | null
  amount: number
}

export interface ComplexMetrics {
  /** Weighted rep sum. Comparable between complexes; not a difficulty claim. */
  relativeLoad: number
  gripIndex: number
  drivePatterns: DrivePattern[]
  ballisticCount: number
  peak: BellPosition
}

export interface GeneratedComplex {
  name: string
  steps: PrescribedMovement[]
  /**
   * Ground to ground. The trailing `ground` is the implicit lowering after the
   * last rep, not a movement the athlete performs.
   */
  trail: TrailPoint[]
  metrics: ComplexMetrics
  warnings: string[]
}
