import { encodePacingSetup } from '@/lib/hyroxPacingSetupLink'
import type { ShareRow, ShareSpec } from '@/lib/sharePayload'
import { formatDuration } from '@/lib/hyroxPacingCalculator'
import type { PacingResult } from '@/lib/hyroxPacingCalculator'
import type { Division } from '@/lib/hyroxPacingData'

export interface PacingShareInputs {
  result: PacingResult
  goalSeconds: number
  biasPercent: number
  division: Division
}

function rowFrom(label: string, seconds: number): ShareRow {
  return { primary: formatDuration(seconds), secondary: label }
}

/** Build a ShareSpec for the pacing calculator result. */
export function buildHyroxPacingShareSpec(inputs: PacingShareInputs): ShareSpec {
  const { result, goalSeconds, biasPercent, division } = inputs
  const divLabel = division.charAt(0).toUpperCase() + division.slice(1)
  const goalLabel = formatDuration(goalSeconds)

  const setupQs = encodePacingSetup({ goalSeconds, biasPercent, division })

  const rows: ShareRow[] = result.segments.map((seg) => rowFrom(seg.label, seg.seconds))

  return {
    card: {
      badge: 'PACING',
      eyebrow: `Goal: ${goalLabel} · ${divLabel}`,
      headline: 'HYROX Race-Day Pacing',
      rows,
      footnote: 'Benchmarks from aggregated HYROX results — treat as targets',
      footerUrl: 'ironvolume.com/hyrox-pacing-calculator',
    },
    textHeader: `HYROX Race-Day Pacing · Goal: ${goalLabel} · ${divLabel}`,
    textFooter: 'Pacing benchmarks based on aggregated HYROX results data',
    buildLink: () => `${window.location.origin}/hyrox-pacing-calculator?${setupQs}`,
    fileStem: `ironvolume-hyrox-pacing-${goalSeconds}-${division}`,
  }
}
