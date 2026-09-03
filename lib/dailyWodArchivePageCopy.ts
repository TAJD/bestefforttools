import { FORMAT_LABELS } from './dailyWodEnrichmentContent'
import type { HyroxWodFormat } from '@/types/hyrox'

/** Evergreen intro paragraph for a dated /hyrox-wod/[date] archive page. */
export function buildDatedWodIntro(params: {
  dateLabel: string
  format: HyroxWodFormat
  estimatedMinutes: number
  stationNames: string[]
}): string {
  const formatLabel = FORMAT_LABELS[params.format]
  const stations =
    params.stationNames.length > 1
      ? `${params.stationNames.slice(0, -1).join(', ')} and ${params.stationNames[params.stationNames.length - 1]}`
      : (params.stationNames[0] ?? '')

  return (
    `This is the HYROX WOD Iron Volume published for ${params.dateLabel} — a ${formatLabel} session ` +
    `built around ${stations}, run to the exact prescriptions below. Estimated time is around ` +
    `${params.estimatedMinutes} minutes including transitions between stations. Every visitor who trained ` +
    `this session on ${params.dateLabel} did the same workout, so it works as a shared benchmark: run the ` +
    `split targets below to pace it, use the scaling notes if you're missing equipment, and check the FAQ ` +
    `for how the day's format and stations were picked.`
  )
}
