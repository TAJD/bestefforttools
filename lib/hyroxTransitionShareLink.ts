import { readBoundedInt } from '@/lib/searchParamReader'

export interface HyroxTransitionSetup {
  exerciseId: number
  timeBoxValue: number
  /** Whole percent — UI uses 10..150. */
  percentageRaceDistance: number
  includeRunning: boolean
  seed?: string
}

export function encodeTransitionSetup(setup: HyroxTransitionSetup): string {
  const params = new URLSearchParams()
  params.set('htm', '1')
  params.set('hte', String(setup.exerciseId))
  params.set('htt', String(setup.timeBoxValue))
  params.set('htp', String(setup.percentageRaceDistance))
  params.set('htr', setup.includeRunning ? '1' : '0')
  if (setup.seed) params.set('hts', setup.seed)
  return params.toString()
}

export interface DecodedTransitionSetup {
  exerciseId?: number
  timeBoxValue?: number
  percentageRaceDistance?: number
  includeRunning?: boolean
  seed?: string
}

export function decodeTransitionSetup(params: URLSearchParams): DecodedTransitionSetup {
  const out: DecodedTransitionSetup = {}

  const e = readBoundedInt(params, 'hte', 1, 99)
  if (e != null) out.exerciseId = e

  const t = readBoundedInt(params, 'htt', 1, 600)
  if (t != null) out.timeBoxValue = t

  const p = readBoundedInt(params, 'htp', 10, 150)
  if (p != null) out.percentageRaceDistance = p

  const r = params.get('htr')
  if (r === '1' || r === '0') out.includeRunning = r === '1'

  const s = params.get('hts')
  if (s && /^[a-z0-9]{6}$/.test(s)) out.seed = s

  return out
}

export function hasTransitionSetupParams(params: URLSearchParams): boolean {
  return params.get('htm') === '1' || params.has('hte')
}
