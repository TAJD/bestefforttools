import type { HyroxWodFormat } from '@/types/hyrox'
import { readBoundedInt } from '@/lib/searchParamReader'

const FORMAT_VALUES: HyroxWodFormat[] = ['amrap', 'emom', '21-15-9', 'intervals']

export interface HyroxWodSetup {
  format: HyroxWodFormat
  exerciseIds: number[]
  durationMinutes?: number
  intervalSeconds?: number
  workSeconds?: number
  restSeconds?: number
  totalRounds?: number
  seed?: string
}

const FORMAT_TO_CODE: Record<HyroxWodFormat, string> = {
  amrap: 'a',
  emom: 'e',
  '21-15-9': 't',
  intervals: 'i',
}

const CODE_TO_FORMAT: Record<string, HyroxWodFormat> = Object.fromEntries(
  Object.entries(FORMAT_TO_CODE).map(([k, v]) => [v, k as HyroxWodFormat])
)

// Per-format list of timing fields to emit. Keeps encodeWodSetup itself a
// straight-line dispatch and lets cofferdam's complexity check focus on
// each tiny emitter rather than the wrapper.
const FIELD_EMITTERS: Record<HyroxWodFormat, (p: URLSearchParams, s: HyroxWodSetup) => void> = {
  amrap: (p, s) => {
    if (s.durationMinutes != null) p.set('wm', String(s.durationMinutes))
  },
  emom: (p, s) => {
    if (s.durationMinutes != null) p.set('wm', String(s.durationMinutes))
    if (s.intervalSeconds != null) p.set('wi', String(s.intervalSeconds))
  },
  '21-15-9': () => {
    // Format dictates the structure entirely; no timing fields.
  },
  intervals: (p, s) => {
    if (s.workSeconds != null) p.set('ww', String(s.workSeconds))
    if (s.restSeconds != null) p.set('wr', String(s.restSeconds))
    if (s.totalRounds != null) p.set('wn', String(s.totalRounds))
  },
}

export function encodeWodSetup(setup: HyroxWodSetup): string {
  const params = new URLSearchParams()
  params.set('wod', '1')
  params.set('wf', FORMAT_TO_CODE[setup.format])
  if (setup.exerciseIds.length > 0) {
    params.set('we', setup.exerciseIds.join(','))
  }
  FIELD_EMITTERS[setup.format](params, setup)
  if (setup.seed) params.set('ws', setup.seed)
  return params.toString()
}

export interface DecodedWodSetup {
  format?: HyroxWodFormat
  exerciseIds?: number[]
  durationMinutes?: number
  intervalSeconds?: number
  workSeconds?: number
  restSeconds?: number
  totalRounds?: number
  seed?: string
}

// Bounded-int decode rules driven by config rather than per-key branches —
// keeps decodeWodSetup itself under cofferdam's cyclomatic-complexity budget.
const INT_FIELDS: ReadonlyArray<readonly [string, keyof DecodedWodSetup, number, number]> = [
  ['wm', 'durationMinutes', 1, 60],
  ['wi', 'intervalSeconds', 30, 300],
  ['ww', 'workSeconds', 15, 300],
  ['wr', 'restSeconds', 0, 300],
  ['wn', 'totalRounds', 1, 30],
] as const

function decodeExerciseIds(raw: string): number[] | null {
  const ids = raw
    .split(',')
    .map((s) => Number(s.trim()))
    .filter((n) => Number.isFinite(n) && n > 0)
    .map((n) => Math.round(n))
  return ids.length > 0 ? Array.from(new Set(ids)) : null
}

export function decodeWodSetup(params: URLSearchParams): DecodedWodSetup {
  const out: DecodedWodSetup = {}

  const wf = params.get('wf')
  if (wf && CODE_TO_FORMAT[wf]) out.format = CODE_TO_FORMAT[wf]

  const we = params.get('we')
  if (we) {
    const ids = decodeExerciseIds(we)
    if (ids) out.exerciseIds = ids
  }

  for (const [key, prop, min, max] of INT_FIELDS) {
    const v = readBoundedInt(params, key, min, max)
    if (v != null) (out[prop] as number) = v
  }

  const ws = params.get('ws')
  if (ws && /^[a-z0-9]{6}$/.test(ws)) out.seed = ws

  return out
}

export function hasWodSetupParams(params: URLSearchParams): boolean {
  return (
    params.get('wod') === '1' || FORMAT_VALUES.some((f) => params.get('wf') === FORMAT_TO_CODE[f])
  )
}
