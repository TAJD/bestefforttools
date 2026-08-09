import { WorkoutValidationError } from '@/lib/hyroxWorkoutGenerator'
import {
  ANCHOR_ROWS,
  AnchorRow,
  PROVISIONAL_DIVISIONS,
  RACE_STATIONS,
  divisionMultipliers,
  type Division,
} from '@/lib/hyroxPacingData'

const MIN_GOAL_SECONDS = 1800 // 30:00
const MAX_GOAL_SECONDS = 10800 // 3:00:00
const MIN_BIAS = -0.2
const MAX_BIAS = 0.2

/** Format seconds as mm:ss or h:mm:ss for >= 3600s. */
export function formatDuration(seconds: number): string {
  const s = Math.round(seconds)
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(sec).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

export interface PacingSegment {
  kind: 'run' | 'station' | 'rox'
  label: string
  seconds: number
  cumulativeSeconds: number
  /** Min/km pace string (runs only — the split itself, since each run is 1 km). */
  pacePerKm?: string
  /** Min/500m pace string (SkiErg and Rowing only). */
  pacePer500m?: string
}

export interface PacingResult {
  goalSeconds: number
  division: Division
  isProvisional: boolean
  segments: PacingSegment[]
}

/** Linear interpolation between two anchor rows, clamped to the table range. */
function interpolate(goalSeconds: number): { runs: number[]; stations: number[]; rox: number } {
  const anchors = ANCHOR_ROWS

  if (goalSeconds <= anchors[0].goalSeconds) {
    const a = anchors[0]
    return { runs: [...a.runs], stations: [...a.stations], rox: a.rox }
  }
  if (goalSeconds >= anchors[anchors.length - 1].goalSeconds) {
    const a = anchors[anchors.length - 1]
    return { runs: [...a.runs], stations: [...a.stations], rox: a.rox }
  }

  let lo: AnchorRow = anchors[0]
  let hi: AnchorRow = anchors[1]
  for (let i = 1; i < anchors.length; i++) {
    if (anchors[i].goalSeconds >= goalSeconds) {
      lo = anchors[i - 1]
      hi = anchors[i]
      break
    }
  }

  const t = (goalSeconds - lo.goalSeconds) / (hi.goalSeconds - lo.goalSeconds)
  return {
    runs: lo.runs.map((v, i) => v + t * (hi.runs[i] - v)),
    stations: lo.stations.map((v, i) => v + t * (hi.stations[i] - v)),
    rox: lo.rox + t * (hi.rox - lo.rox),
  }
}

/** Largest-remainder rounding: distributes residual ±1s so Σ === total exactly. */
function largestRemainderRound(values: number[], total: number): number[] {
  const floors = values.map(Math.floor)
  const fracs = values.map((v, i) => v - floors[i])
  const residual = total - floors.reduce((a, b) => a + b, 0)

  // Sort indices by fractional part descending
  const order = fracs
    .map((f, i) => ({ f, i }))
    .sort((a, b) => b.f - a.f)
    .map(({ i }) => i)

  const result = [...floors]
  for (let k = 0; k < residual; k++) {
    result[order[k]] += 1
  }
  return result
}

export function calculatePacing(input: {
  goalSeconds: number
  division: Division
  runStationBias?: number
}): PacingResult {
  const { goalSeconds, division } = input
  const bias = Math.min(MAX_BIAS, Math.max(MIN_BIAS, input.runStationBias ?? 0))

  if (
    !Number.isFinite(goalSeconds) ||
    goalSeconds < MIN_GOAL_SECONDS ||
    goalSeconds > MAX_GOAL_SECONDS
  ) {
    throw new WorkoutValidationError(
      `Goal time must be between 30:00 and 3:00:00 (got ${goalSeconds}s)`
    )
  }

  // Step 1+2: Interpolate from anchor table
  const { runs, stations, rox } = interpolate(goalSeconds)

  // Step 3: Apply division multipliers
  const mults = divisionMultipliers(division)
  const divRuns = runs.map((v) => v * mults.runs)
  const divStations = stations.map((v, i) => v * mults.stations[i])

  // Step 4: Apply run/station bias
  // k = Σruns/Σstations so bias scaling keeps the pool sum roughly constant
  const sumRuns = divRuns.reduce((a, b) => a + b, 0)
  const sumStations = divStations.reduce((a, b) => a + b, 0)
  const k = sumStations > 0 ? sumRuns / sumStations : 1

  const biasedRuns = divRuns.map((v) => v * (1 + bias))
  const biasedStations = divStations.map((v) => v * (1 - bias * k))

  // Step 5: Normalize so grand total === goalSeconds (pre-rounding)
  const rawTotal =
    biasedRuns.reduce((a, b) => a + b, 0) + biasedStations.reduce((a, b) => a + b, 0) + rox
  const scale = goalSeconds / rawTotal

  const scaledRuns = biasedRuns.map((v) => v * scale)
  const scaledStations = biasedStations.map((v) => v * scale)
  const scaledRox = rox * scale

  // Step 6: Round + reconcile with largest-remainder so Σ === goalSeconds exactly
  const allRaw = [...scaledRuns, ...scaledStations, scaledRox]
  const rounded = largestRemainderRound(allRaw, goalSeconds)

  const roundedRuns = rounded.slice(0, 8)
  const roundedStations = rounded.slice(8, 16)
  const roundedRox = rounded[16]

  // Step 7: Build ordered segments (Run1, S1, Run2, S2, …, Run8, S8, Rox)
  let cumulative = 0
  const segments: PacingSegment[] = []

  for (let i = 0; i < 8; i++) {
    // Run segment
    const runSec = roundedRuns[i]
    cumulative += runSec
    segments.push({
      kind: 'run',
      label: `Run ${i + 1} (1 km)`,
      seconds: runSec,
      cumulativeSeconds: cumulative,
      pacePerKm: formatDuration(runSec),
    })

    // Station segment
    const stationSec = roundedStations[i]
    cumulative += stationSec
    const station = RACE_STATIONS[i]
    const seg: PacingSegment = {
      kind: 'station',
      label: station.label,
      seconds: stationSec,
      cumulativeSeconds: cumulative,
    }
    if (station.hasPer500m) {
      seg.pacePer500m = formatDuration(stationSec / 2)
    }
    segments.push(seg)
  }

  // RoxZone — listed as final entry; cumulative === goalSeconds after it
  cumulative += roundedRox
  segments.push({
    kind: 'rox',
    label: 'RoxZone',
    seconds: roundedRox,
    cumulativeSeconds: cumulative,
  })

  return {
    goalSeconds,
    division,
    isProvisional: PROVISIONAL_DIVISIONS.has(division),
    segments,
  }
}
