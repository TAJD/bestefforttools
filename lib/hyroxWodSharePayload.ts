import { encodeWodSetup } from '@/lib/hyroxWodSetupLink'
import type { ShareRow, ShareSpec } from '@/lib/sharePayload'
import type { HyroxWodFormat, HyroxWodWorkout } from '@/types/hyrox'

export interface HyroxWodShareInputs {
  workout: HyroxWodWorkout
  format: HyroxWodFormat
  exerciseIds: number[]
  durationMinutes: number
  intervalSeconds: number
  workSeconds: number
  restSeconds: number
  totalRounds: number
  seed: string | null
}

const FORMAT_LABEL: Record<HyroxWodFormat, string> = {
  amrap: 'AMRAP',
  emom: 'EMOM',
  '21-15-9': '21-15-9',
  intervals: 'INTERVALS',
}

function rowFrom(p: { name: string; amount: number; unit: 'distance' | 'rep' }): ShareRow {
  return {
    primary: p.unit === 'distance' ? `${p.amount}m` : `${p.amount} reps`,
    secondary: p.name,
  }
}

interface FormatShape {
  eyebrow: string
  headline: (rowCount: number) => string
  rows: ShareRow[]
  footnote?: string
}

const FORMAT_SHAPE: Record<HyroxWodFormat, (w: HyroxWodWorkout) => FormatShape> = {
  amrap: (w) => {
    if (w.format !== 'amrap') throw new Error('format mismatch')
    return {
      eyebrow: `AMRAP · ${w.durationMinutes} min cap`,
      headline: (n) => `${w.durationMinutes} min · ${n} stations`,
      rows: w.prescriptions.map(rowFrom),
    }
  },
  emom: (w) => {
    if (w.format !== 'emom') throw new Error('format mismatch')
    return {
      eyebrow: `EMOM · ${w.totalMinutes} min · every ${w.intervalSeconds}s`,
      headline: (n) => `${w.totalMinutes} min · ${n} stations`,
      rows: w.rotation.map(rowFrom),
      footnote: 'Rotate each interval',
    }
  },
  '21-15-9': (w) => {
    if (w.format !== '21-15-9') throw new Error('format mismatch')
    return {
      eyebrow: '21-15-9 · For time',
      headline: (n) => `21-15-9 · ${n} movements`,
      rows: w.rounds[0].prescriptions.map((p, i) => ({
        primary: `${w.rounds.map((r) => r.prescriptions[i].amount).join(' / ')}${
          p.unit === 'distance' ? 'm' : ' reps'
        }`,
        secondary: p.name,
      })),
      footnote: 'Three rounds, descending',
    }
  },
  intervals: (w) => {
    if (w.format !== 'intervals') throw new Error('format mismatch')
    return {
      eyebrow: `Intervals · ${w.totalRounds} × (${w.workSeconds}s / ${w.restSeconds}s)`,
      headline: (n) => `${w.totalRounds} rounds · ${n} stations`,
      rows: w.rotation.map(rowFrom),
      footnote: 'Rotate stations each work block',
    }
  },
}

/** Build a ShareSpec for a HyroxWodWorkout via per-format dispatch. */
export function buildHyroxWodShareSpec(inputs: HyroxWodShareInputs): ShareSpec {
  const { workout, format } = inputs
  const shape = FORMAT_SHAPE[workout.format](workout)
  const setupQs = encodeWodSetup({
    format,
    exerciseIds: inputs.exerciseIds,
    durationMinutes: inputs.durationMinutes,
    intervalSeconds: inputs.intervalSeconds,
    workSeconds: inputs.workSeconds,
    restSeconds: inputs.restSeconds,
    totalRounds: inputs.totalRounds,
    ...(inputs.seed ? { seed: inputs.seed } : {}),
  })

  const footerUrl = inputs.seed
    ? `ironvolume.com/hyrox-workout-generator?ws=${inputs.seed}`
    : 'ironvolume.com/hyrox-workout-generator'

  return {
    card: {
      badge: FORMAT_LABEL[workout.format],
      eyebrow: shape.eyebrow,
      headline: shape.headline(shape.rows.length),
      rows: shape.rows,
      footnote: shape.footnote,
      footerUrl,
      footerPill: inputs.seed ? `Seed ${inputs.seed}` : undefined,
    },
    textHeader: `HYROX WOD · ${shape.eyebrow}`,
    textFooter: shape.footnote,
    buildLink: () => `${window.location.origin}/hyrox-workout-generator?${setupQs}`,
    fileStem: `ironvolume-hyrox-wod-${workout.format}-${inputs.seed ?? Date.now()}`,
  }
}
