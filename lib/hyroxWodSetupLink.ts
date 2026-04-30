import type { HyroxWodFormat } from '@/types/hyrox'

const FORMAT_VALUES: HyroxWodFormat[] = ['amrap', 'emom', '21-15-9', 'intervals']

export interface HyroxWodSetup {
  format: HyroxWodFormat
  exerciseIds: number[]
  durationMinutes?: number
  intervalSeconds?: number
  workSeconds?: number
  restSeconds?: number
  totalRounds?: number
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

export function encodeWodSetup(setup: HyroxWodSetup): string {
  const params = new URLSearchParams()
  params.set('wod', '1')
  params.set('wf', FORMAT_TO_CODE[setup.format])
  if (setup.exerciseIds.length > 0) {
    params.set('we', setup.exerciseIds.join(','))
  }
  if (setup.durationMinutes != null) params.set('wm', String(setup.durationMinutes))
  if (setup.intervalSeconds != null) params.set('wi', String(setup.intervalSeconds))
  if (setup.workSeconds != null) params.set('ww', String(setup.workSeconds))
  if (setup.restSeconds != null) params.set('wr', String(setup.restSeconds))
  if (setup.totalRounds != null) params.set('wn', String(setup.totalRounds))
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
}

function readPositiveInt(raw: string | null, min: number, max: number): number | undefined {
  if (raw == null) return undefined
  const n = Number(raw)
  if (!Number.isFinite(n)) return undefined
  const r = Math.round(n)
  if (r < min || r > max) return undefined
  return r
}

export function decodeWodSetup(params: URLSearchParams): DecodedWodSetup {
  const out: DecodedWodSetup = {}

  const wf = params.get('wf')
  if (wf && CODE_TO_FORMAT[wf]) out.format = CODE_TO_FORMAT[wf]

  const we = params.get('we')
  if (we) {
    const ids = we
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0)
      .map((n) => Math.round(n))
    if (ids.length > 0) out.exerciseIds = Array.from(new Set(ids))
  }

  const wm = readPositiveInt(params.get('wm'), 1, 60)
  if (wm) out.durationMinutes = wm

  const wi = readPositiveInt(params.get('wi'), 30, 300)
  if (wi) out.intervalSeconds = wi

  const ww = readPositiveInt(params.get('ww'), 15, 300)
  if (ww) out.workSeconds = ww

  const wr = readPositiveInt(params.get('wr'), 0, 300)
  if (wr != null) out.restSeconds = wr

  const wn = readPositiveInt(params.get('wn'), 1, 30)
  if (wn) out.totalRounds = wn

  return out
}

export function hasWodSetupParams(params: URLSearchParams): boolean {
  return (
    params.get('wod') === '1' || FORMAT_VALUES.some((f) => params.get('wf') === FORMAT_TO_CODE[f])
  )
}
