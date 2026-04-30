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

  const wm = readBoundedInt(params, 'wm', 1, 60)
  if (wm != null) out.durationMinutes = wm

  const wi = readBoundedInt(params, 'wi', 30, 300)
  if (wi != null) out.intervalSeconds = wi

  const ww = readBoundedInt(params, 'ww', 15, 300)
  if (ww != null) out.workSeconds = ww

  const wr = readBoundedInt(params, 'wr', 0, 300)
  if (wr != null) out.restSeconds = wr

  const wn = readBoundedInt(params, 'wn', 1, 30)
  if (wn != null) out.totalRounds = wn

  return out
}

export function hasWodSetupParams(params: URLSearchParams): boolean {
  return (
    params.get('wod') === '1' || FORMAT_VALUES.some((f) => params.get('wf') === FORMAT_TO_CODE[f])
  )
}
