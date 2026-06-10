import type { Division, Modality } from './types'

export const SEASON = 2026

// CONFIRMED: score = sum of heaviest bar per lift (not tonnage × reps)
// Source: "2025 'combined weight of max lifts' + 2026 'total weight lifted' + FindYourEdge explicit disambiguation"
export const STRENGTH_TOTAL_MODE = 'loads' as const
export const STRENGTH_REP_SCHEME = { press: 1, squat: 3, deadlift: 5 } as const

// CONFIRMED: individuals start on run (baton-carry convention)
export const ENDURANCE_START_MODE: Modality = 'run'
export const ENDURANCE_DURATION_SEC = 22 * 60 // 1320 s
// Switch distance by division — LITE (500m) not in this tool's scope
export const ENDURANCE_SWITCH_METRES: Record<Division, number> = {
  individual: 750,
  pro: 1000,
}
// ASSUMED: ~6 s transition between modalities (labeled, not officially published)
export const ENDURANCE_TRANSITION_SEC = 6

export const METCON_CAP_SEC = 25 * 60 // 1500 s
// ASSUMED: ~6 s transition between stations (labeled, not officially published)
export const METCON_TRANSITION_SEC = 6

// INFERRED (corroborated by leaderboard arithmetic, not stated verbatim on official page)
// rank-sum: lower points = better; points = Σ zone placings
export const SCORING_MODE = 'rank_sum' as const

// Gender-specific ski-erg cal targets (individual division; pro loads differ)
// M 45 cal / F 30 cal — CONFIRMED from official sources
export const SKI_CALS: Record<'M' | 'F', number> = { M: 45, F: 30 }

// Number of MetCon-X stations (includes closing ski erg)
// ⚠️  The closing 45-cal ski erg (station 7) is in the design spec but has NOT been
//     independently verified for the individual division. Labeled estimate.
export const METCON_STATION_COUNT = 7

// G2OH rep count (30 single-arm alternating DB) — confirmed for individual
export const GTOH_REPS = 30
// Box jump-over reps — confirmed for individual
export const BOX_REPS = 30

// Default rates for MetCon-X estimation — labeled as estimates, user-overridable in the UI
export const DEFAULT_METCON_RATES = {
  skiCalPerMin: 16,
  gtohRepsPerMin: 12,
  sandbagSec: 60, // estimated: 30m sandbag carry (reps/distance not independently verified)
  boxRepsPerMin: 20,
  lungeSec: 90, // estimated: 30m DB walking lunge (reps/distance not independently verified)
  burpeeSec: 90, // estimated: 30m burpee broad jump (reps/distance not independently verified)
} as const
