import { HYROX_EXERCISES } from './hyroxExerciseData'
import {
  FORMAT_CUES,
  FORMAT_LABELS,
  STATION_SCALING_NOTES,
  TRANSITION_SECONDS_PER_STATION_CHANGE,
} from './dailyWodEnrichmentContent'
import { calculatePacing, formatDuration } from './hyroxPacingCalculator'
import type { HyroxWodSetup } from './hyroxWodSetupLink'
import type { HyroxWodPrescription, HyroxWodWorkout, Unit } from '@/types/hyrox'

const BENCHMARK_GOAL_SECONDS = 5400

export interface StationSplitTarget {
  station: string
  amount: number
  unit: Unit
  targetSeconds: number
  basis: string
}

export interface DailyWodEnrichment {
  splitTargets: StationSplitTarget[]
  estimatedMinutes: number
  scalingNotes: { station: string; note: string }[]
  formatCue: string
  faqs: { question: string; answer: string }[]
}

interface StationTotal {
  station: string
  amount: number
  unit: Unit
}

function prescriptionsOf(workout: HyroxWodWorkout): HyroxWodPrescription[] {
  switch (workout.format) {
    case 'amrap':
      return workout.prescriptions
    case 'emom':
    case 'intervals':
      return workout.rotation
    case '21-15-9':
      return workout.rounds.flatMap((round) => round.prescriptions)
  }
}

function totalAmountsByStation(workout: HyroxWodWorkout): StationTotal[] {
  const totals = new Map<string, StationTotal>()
  for (const p of prescriptionsOf(workout)) {
    if (!HYROX_EXERCISES.some((ex) => ex.name === p.name)) continue
    const existing = totals.get(p.name)
    if (existing) {
      existing.amount += p.amount
    } else {
      totals.set(p.name, { station: p.name, amount: p.amount, unit: p.unit })
    }
  }
  return [...totals.values()]
}

function benchmarkSecondsByStation(): Map<string, number> {
  const pacing = calculatePacing({ goalSeconds: BENCHMARK_GOAL_SECONDS, division: 'open' })
  const map = new Map<string, number>()
  for (const seg of pacing.segments) {
    if (seg.kind === 'station') map.set(seg.label, seg.seconds)
  }
  return map
}

function buildSplitTargets(workout: HyroxWodWorkout): StationSplitTarget[] {
  const benchmarks = benchmarkSecondsByStation()
  const benchmarkLabel = formatDuration(BENCHMARK_GOAL_SECONDS)
  return totalAmountsByStation(workout).map(({ station, amount, unit }) => {
    const exercise = HYROX_EXERCISES.find((ex) => ex.name === station)
    const benchmarkSeconds = benchmarks.get(station) ?? 0
    const competitionDistance = exercise?.competitionDistance ?? amount
    const targetSeconds = Math.round(benchmarkSeconds * (amount / competitionDistance))
    return {
      station,
      amount,
      unit,
      targetSeconds,
      basis: `Scaled from the Open-division ${benchmarkLabel} pace guide (${formatDuration(benchmarkSeconds)} for the full ${competitionDistance}${unit === 'rep' ? ' reps' : 'm'} station).`,
    }
  })
}

function estimateMinutes(workout: HyroxWodWorkout, splitTargets: StationSplitTarget[]): number {
  switch (workout.format) {
    case 'amrap':
      return workout.durationMinutes
    case 'emom':
      return workout.totalMinutes
    case 'intervals': {
      const totalSeconds =
        workout.workSeconds * workout.totalRounds +
        workout.restSeconds * Math.max(0, workout.totalRounds - 1)
      return Math.ceil(totalSeconds / 60)
    }
    case '21-15-9': {
      const splitSeconds = splitTargets.reduce((sum, t) => sum + t.targetSeconds, 0)
      const transitionCount = Math.max(0, splitTargets.length * workout.rounds.length - 1)
      const transitions = transitionCount * TRANSITION_SECONDS_PER_STATION_CHANGE
      return Math.ceil((splitSeconds + transitions) / 60)
    }
  }
}

function buildFaqs(
  workout: HyroxWodWorkout,
  splitTargets: StationSplitTarget[],
  formatCue: string,
  dateLabel: string
): { question: string; answer: string }[] {
  const formatLabel = FORMAT_LABELS[workout.format]
  const hardest = [...splitTargets].sort((a, b) => b.targetSeconds - a.targetSeconds)[0]

  return [
    {
      question: `What format is the HYROX WOD for ${dateLabel}?`,
      answer: `It's a ${formatLabel} workout. ${formatCue}`,
    },
    {
      question: `Which station is hardest in this session?`,
      answer: hardest
        ? `${hardest.station} carries the biggest target time in this session at roughly ${formatDuration(hardest.targetSeconds)}. ${STATION_SCALING_NOTES[hardest.station] ?? ''}`.trim()
        : `Pacing depends on which stations were drawn for ${dateLabel} — check the split targets above.`,
    },
    {
      question: `Can I scale this session?`,
      answer: `Yes — every station below has a scaling note for common equipment or ability substitutions. Keep the prescribed amount or time and adjust load/height instead.`,
    },
  ]
}

export function enrichDailyWod(
  workout: HyroxWodWorkout,
  _setup: HyroxWodSetup,
  dateLabel: string
): DailyWodEnrichment {
  const splitTargets = buildSplitTargets(workout)
  const estimatedMinutes = estimateMinutes(workout, splitTargets)
  const scalingNotes = splitTargets.map(({ station }) => ({
    station,
    note: STATION_SCALING_NOTES[station] ?? 'Scale load or range of motion to keep moving.',
  }))
  const formatCue = FORMAT_CUES[workout.format]
  const faqs = buildFaqs(workout, splitTargets, formatCue, dateLabel)

  return { splitTargets, estimatedMinutes, scalingNotes, formatCue, faqs }
}
