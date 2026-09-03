import type {
  Division,
  Gender,
  StrengthLifts,
  EnduranceInputs,
  MetconRates,
  MetconSplits,
} from './types'
import {
  ENDURANCE_DURATION_SEC,
  ENDURANCE_SWITCH_METRES,
  ENDURANCE_START_MODE,
  ENDURANCE_TRANSITION_SEC,
  METCON_CAP_SEC,
  METCON_TRANSITION_SEC,
  SKI_CALS,
  METCON_STATION_COUNT,
  GTOH_REPS,
  BOX_REPS,
} from './format-2026'

export interface StrengthBreakdown {
  pressLoad: number
  squatLoad: number
  deadliftLoad: number
  total: number
}

export interface MetconResult {
  seconds: number
  capped: boolean
}

/** Inverse Epley: estimate the load at n reps from a 1RM. */
export function inverseEpley(oneRM: number, reps: number): number {
  if (reps === 1) return oneRM
  return oneRM / (1 + reps / 30)
}

/** Compute strength-zone total (loads mode: sum of heaviest bar per lift). */
export function strengthTotal(lifts: StrengthLifts): StrengthBreakdown {
  const pressLoad = lifts.press1RM
  const squatLoad =
    lifts.squat.asRepMax === 3 ? lifts.squat.value : inverseEpley(lifts.squat.value, 3)
  const deadliftLoad =
    lifts.deadlift.asRepMax === 5 ? lifts.deadlift.value : inverseEpley(lifts.deadlift.value, 5)

  return { pressLoad, squatLoad, deadliftLoad, total: pressLoad + squatLoad + deadliftLoad }
}

/**
 * Simulate the 22-min alternating run/row test.
 * Switches every `S` metres (750 individual / 1000 pro).
 * Returns total combined metres (rounded).
 */
export function enduranceDistance(inputs: EnduranceInputs, division: Division): number {
  const T = ENDURANCE_DURATION_SEC
  const S = ENDURANCE_SWITCH_METRES[division]

  const sPerM = {
    run: inputs.runPaceSecPerKm / 1000,
    row: inputs.rowPaceSecPer500 / 500,
  }

  let t = 0
  let dist = 0
  let mode: 'run' | 'row' = ENDURANCE_START_MODE

  while (t < T) {
    const segTime = S * sPerM[mode]
    if (t + segTime <= T) {
      dist += S
      t += segTime + ENDURANCE_TRANSITION_SEC
      mode = mode === 'run' ? 'row' : 'run'
    } else {
      dist += (T - t) / sPerM[mode]
      t = T
    }
  }

  return Math.round(dist)
}

/**
 * Compute MetCon-X time from per-station rates.
 * Caps at 1500 s (25 min); returns `capped: true` when over time.
 *
 * Division affects prescribed loads (display only in Tier A — not reflected in time).
 * Gender affects ski-erg cal targets: M=45, F=30.
 */
export function metconTime(rates: MetconRates, _division: Division, gender: Gender): MetconResult {
  const skiCals = SKI_CALS[gender]
  const skiTime = (skiCals / rates.skiCalPerMin) * 60
  const gtohTime = (GTOH_REPS / rates.gtohRepsPerMin) * 60
  const boxTime = (BOX_REPS / rates.boxRepsPerMin) * 60

  const stationTimes = [
    skiTime,
    gtohTime,
    rates.sandbagSec,
    boxTime,
    rates.lungeSec,
    rates.burpeeSec,
    skiTime, // closing ski — labeled estimate for individual (see format-2026.ts)
  ]

  return metconResultFromStationTimes(stationTimes)
}

export function metconTimeFromSplits(splits: MetconSplits): MetconResult {
  const stationTimes = [
    splits.ski1Sec,
    splits.gtohSec,
    splits.sandbagSec,
    splits.boxSec,
    splits.lungeSec,
    splits.burpeeSec,
    splits.ski2Sec,
  ]

  return metconResultFromStationTimes(stationTimes)
}

function metconResultFromStationTimes(stationTimes: number[]): MetconResult {
  const workTime = stationTimes.reduce((a, b) => a + b, 0)
  const transitions = (METCON_STATION_COUNT - 1) * METCON_TRANSITION_SEC
  const total = workTime + transitions

  if (total > METCON_CAP_SEC) return { seconds: METCON_CAP_SEC, capped: true }
  return { seconds: Math.round(total), capped: false }
}
