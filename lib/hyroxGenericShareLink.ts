import { readBoundedInt } from '@/lib/searchParamReader'

export interface HyroxGenericSetup {
  timeBoxValue: number
  exerciseCount: number
  selectedExerciseIds: number[]
  includeRunning: boolean
  seed?: string
}

export function encodeGenericSetup(setup: HyroxGenericSetup): string {
  const params = new URLSearchParams()
  params.set('hgm', '1')
  params.set('hgt', String(setup.timeBoxValue))
  params.set('hgc', String(setup.exerciseCount))
  if (setup.selectedExerciseIds.length > 0) {
    params.set('hge', setup.selectedExerciseIds.join(','))
  }
  params.set('hgr', setup.includeRunning ? '1' : '0')
  if (setup.seed) params.set('hgs', setup.seed)
  return params.toString()
}

export interface DecodedGenericSetup {
  timeBoxValue?: number
  exerciseCount?: number
  selectedExerciseIds?: number[]
  includeRunning?: boolean
  seed?: string
}

export function decodeGenericSetup(params: URLSearchParams): DecodedGenericSetup {
  const out: DecodedGenericSetup = {}

  const t = readBoundedInt(params, 'hgt', 1, 600)
  if (t != null) out.timeBoxValue = t

  const c = readBoundedInt(params, 'hgc', 2, 12)
  if (c != null) out.exerciseCount = c

  const e = params.get('hge')
  if (e) {
    const ids = e
      .split(',')
      .map((s) => Number(s.trim()))
      .filter((n) => Number.isFinite(n) && n > 0)
      .map((n) => Math.round(n))
    if (ids.length > 0) out.selectedExerciseIds = Array.from(new Set(ids))
  }

  const r = params.get('hgr')
  if (r === '1' || r === '0') out.includeRunning = r === '1'

  const s = params.get('hgs')
  if (s && /^[a-z0-9]{6}$/.test(s)) out.seed = s

  return out
}

export function hasGenericSetupParams(params: URLSearchParams): boolean {
  return params.get('hgm') === '1' || params.has('hge')
}
