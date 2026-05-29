/**
 * HYROX race-day pacing data.
 *
 * NOTE: HYROX_EXERCISES in lib/hyroxExerciseData.ts is NOT in official race order
 * (it lists Lunges/WallBalls/Farmers as ids 6/7/8 but official race order is
 * Farmers Carry(6)/Sandbag Lunges(7)/Wall Balls(8)). This file hardcodes the
 * correct official order. See bead filed in wrap-up for the discrepancy.
 */

export type Division = 'open' | 'pro' | 'doubles' | 'adaptive'

export const DIVISIONS: Division[] = ['open', 'pro', 'doubles', 'adaptive']

/** Divisions whose multipliers are provisional estimates, not sourced data. */
export const PROVISIONAL_DIVISIONS = new Set<Division>(['adaptive'])

/** Race stations in official HYROX competition order (1–8). */
export const RACE_STATIONS = [
  { label: 'SkiErg', hasPer500m: true }, // S1
  { label: 'Sled Push', hasPer500m: false }, // S2
  { label: 'Sled Pull', hasPer500m: false }, // S3
  { label: 'Burpee Broad Jumps', hasPer500m: false }, // S4
  { label: 'Rowing', hasPer500m: true }, // S5
  { label: 'Farmers Carry', hasPer500m: false }, // S6
  { label: 'Sandbag Lunges', hasPer500m: false }, // S7
  { label: 'Wall Balls', hasPer500m: false }, // S8
] as const

export interface AnchorRow {
  goalSeconds: number
  /** Per-1km run splits for the 8 running legs, in race order. */
  runs: [number, number, number, number, number, number, number, number]
  /** Station splits in official race order (S1–S8). */
  stations: [number, number, number, number, number, number, number, number]
  rox: number
}

/**
 * Open-division anchor rows sourced from aggregated HYROX results data.
 * Splits are stored in seconds. Rows are sorted ascending by goalSeconds.
 * The shape templates need not sum exactly to the nominal goal — the
 * calculator normalises to the user's exact target.
 */
export const ANCHOR_ROWS: AnchorRow[] = [
  {
    goalSeconds: 3600, // 1:00:00
    runs: [210, 230, 240, 240, 240, 240, 245, 260],
    stations: [240, 100, 170, 180, 240, 90, 170, 220],
    rox: 270,
  },
  {
    goalSeconds: 4200, // 1:10:00
    runs: [230, 260, 270, 270, 275, 275, 280, 295],
    stations: [260, 130, 220, 220, 260, 110, 210, 270],
    rox: 360,
  },
  {
    goalSeconds: 4800, // 1:20:00
    runs: [255, 290, 300, 300, 305, 305, 315, 320],
    stations: [280, 160, 250, 255, 280, 130, 240, 315],
    rox: 420,
  },
  {
    goalSeconds: 5400, // 1:30:00
    // smoothed: source listed 4:00 (240s) for first run, anomalous vs neighbours
    runs: [285, 320, 340, 340, 345, 345, 350, 360],
    stations: [300, 190, 290, 300, 300, 150, 280, 360],
    rox: 540,
  },
  {
    goalSeconds: 6300, // 1:45:00
    runs: [315, 365, 380, 380, 390, 390, 400, 420],
    stations: [330, 230, 340, 360, 330, 170, 330, 420],
    rox: 600,
  },
  {
    goalSeconds: 7200, // 2:00:00
    runs: [330, 405, 420, 420, 430, 430, 440, 460],
    stations: [360, 260, 390, 420, 360, 190, 380, 480],
    rox: 780,
  },
]

export interface DivisionMultipliers {
  /** Per-station multipliers in official race order (S1–S8). */
  stations: [number, number, number, number, number, number, number, number]
  /** Scalar applied to all 8 run segments. Renormalisation compensates. */
  runs: number
}

/**
 * Returns the per-segment multipliers for a division.
 * Applied before normalisation to goal time, so runs multiplier of 1.0
 * means the renorm step absorbs any station-driven time shift.
 */
export function divisionMultipliers(division: Division): DivisionMultipliers {
  switch (division) {
    case 'open':
      return {
        stations: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
        runs: 1.0,
      }
    case 'pro':
      return {
        // Sources noted inline; "reasoned" = inferred from Pro's heavier loads/distances.
        stations: [
          0.96, // SkiErg — sourced
          1.19, // Sled Push — sourced (much heavier sled)
          1.15, // Sled Pull — reasoned
          1.05, // Burpee Broad Jumps — reasoned
          0.93, // Rowing — sourced (elite rowers pull harder)
          1.1, // Farmers Carry — reasoned
          1.1, // Sandbag Lunges — reasoned
          1.12, // Wall Balls — reasoned: 9 kg / higher target height
        ],
        runs: 1.0,
      }
    case 'doubles':
      // Sourced from hyroxy.com aggregate (2026) — men/women averages rounded to 2 dp.
      // Machine stations (SkiErg, Rowing) are ~0.89–0.93: one athlete performs the
      // full machine distance while the other rests, so time savings are modest.
      // Rep/bodyweight stations (Burpee, Wall Balls) are ~0.59–0.61: partners split
      // the work more evenly, approaching the theoretical 0.50 with overhead.
      // Carry/locomotion stations (Sled Push, Sled Pull, Farmers Carry, Lunges) fall
      // in between at ~0.63–0.79.
      // Runs ×1.0: both partners run every lap; Doubles run pace ≈ Open run pace.
      return {
        stations: [
          0.89, // SkiErg — sourced
          0.63, // Sled Push — sourced
          0.69, // Sled Pull — sourced
          0.59, // Burpee Broad Jumps — sourced
          0.93, // Rowing — sourced
          0.79, // Farmers Carry — sourced
          0.67, // Sandbag Lunges — sourced
          0.61, // Wall Balls — sourced
        ],
        runs: 1.0,
      }
    case 'adaptive':
      // PROVISIONAL — Adaptive has 13+ sub-categories (Upper/Lower Limb, Seated,
      // Neurological, etc.) with different station volumes and run distances (350m
      // instead of 1km for some categories). No public per-station split data exists
      // across sub-categories; placeholder = Open. Do not replace without real data.
      return {
        stations: [1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0, 1.0],
        runs: 1.0,
      }
  }
}
