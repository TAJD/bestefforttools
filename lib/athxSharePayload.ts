import type { ShareRow, ShareSpec } from '@/lib/sharePayload'
import type { Division, Gender } from '@/lib/athx/types'

export interface AthxShareInputs {
  strengthTotal: number | null
  enduranceMetres: number | null
  metconSeconds: number | null
  metconCapped: boolean
  division: Division
  gender: Gender
  buildLink: () => string
}

function formatClock(seconds: number): string {
  const m = Math.floor(seconds / 60)
  const s = Math.round(seconds % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

export function buildAthxShareSpec(inputs: AthxShareInputs): ShareSpec | null {
  const rows: ShareRow[] = []
  if (inputs.strengthTotal != null) {
    rows.push({ primary: `${inputs.strengthTotal.toFixed(1)} kg`, secondary: 'Strength total' })
  }
  if (inputs.enduranceMetres != null) {
    rows.push({
      primary: `${(inputs.enduranceMetres / 1000).toFixed(2)} km`,
      secondary: 'Endurance',
    })
  }
  if (inputs.metconSeconds != null) {
    rows.push({
      primary: formatClock(inputs.metconSeconds),
      secondary: inputs.metconCapped ? 'MetCon X (capped)' : 'MetCon X',
    })
  }
  if (rows.length === 0) return null

  const division = inputs.division === 'pro' ? 'Pro' : 'Individual'
  const gender = inputs.gender === 'M' ? 'Male' : 'Female'
  return {
    card: {
      badge: 'ATHX',
      eyebrow: `${division} · ${gender}`,
      headline: 'ATHX Benchmark',
      rows,
      footnote: 'Estimates — scoring interpretation unverified',
      footerUrl: 'ironvolume.com/athx-benchmark-calculator',
    },
    textHeader: `ATHX Benchmark · ${division} · ${gender}`,
    textFooter: 'Estimates from Iron Volume — scoring interpretation unverified',
    buildLink: inputs.buildLink,
    fileStem: `ironvolume-athx-${division.toLowerCase()}`,
  }
}
