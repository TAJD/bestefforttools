import { readBoundedInt } from '@/lib/searchParamReader'
import { DIVISIONS, type Division } from '@/lib/hyroxPacingData'

export interface PacingSetup {
  goalSeconds: number
  biasPercent: number
  division: Division
}

export interface DecodedPacing {
  goalSeconds?: number
  biasPercent?: number
  division?: Division
}

// Config-driven bounded-int fields for params that map 1:1 to DecodedPacing properties.
// Keeps decode a straight-line loop rather than repeated per-field branches.
const INT_FIELDS: ReadonlyArray<readonly [string, keyof DecodedPacing, number, number]> = [
  ['pg', 'goalSeconds', 1800, 10800],
  ['pb', 'biasPercent', -20, 20],
] as const

export function encodePacingSetup(setup: PacingSetup): string {
  const params = new URLSearchParams()
  params.set('pace', '1')
  params.set('pg', String(setup.goalSeconds))
  params.set('pb', String(setup.biasPercent))
  params.set('pd', String(DIVISIONS.indexOf(setup.division)))
  return params.toString()
}

export function decodePacingSetup(params: URLSearchParams): DecodedPacing {
  const out: DecodedPacing = {}

  for (const [key, prop, min, max] of INT_FIELDS) {
    const v = readBoundedInt(params, key, min, max)
    if (v != null) (out[prop] as number) = v
  }

  // Division index handled separately: pd is an index into DIVISIONS, not a plain int property.
  const pdVal = readBoundedInt(params, 'pd', 0, DIVISIONS.length - 1)
  if (pdVal != null) {
    const div = DIVISIONS[pdVal]
    if (div) out.division = div
  }

  return out
}

export function hasPacingSetupParams(params: URLSearchParams): boolean {
  return params.get('pace') === '1'
}
