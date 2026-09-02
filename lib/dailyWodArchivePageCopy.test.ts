import { describe, expect, it } from 'vitest'

import { buildDatedWodIntro } from './dailyWodArchivePageCopy'
import { enrichDailyWod } from './dailyWodEnrichment'
import { generateHyroxWod } from './hyroxWodGenerator'
import { HYROX_EXERCISES } from './hyroxExerciseData'
import { rngFromSeed } from './seededRng'
import type { HyroxWodFormat } from '@/types/hyrox'

const EXERCISES = HYROX_EXERCISES.slice(0, 3)
const WORD_COUNT_FLOOR = 250

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length
}

function nonBoilerplateWordCount(format: HyroxWodFormat): number {
  const setup = { format, exerciseIds: EXERCISES.map((ex) => ex.id) }
  const workout = generateHyroxWod({ ...setup, exercises: EXERCISES }, rngFromSeed('word-count'))
  const enrichment = enrichDailyWod(workout, setup, '1 September 2026')

  const intro = buildDatedWodIntro({
    dateLabel: '1 September 2026',
    format,
    estimatedMinutes: enrichment.estimatedMinutes,
    stationNames: enrichment.splitTargets.map((t) => t.station),
  })

  const parts = [
    intro,
    enrichment.formatCue,
    ...enrichment.scalingNotes.map((s) => s.note),
    ...enrichment.faqs.flatMap((f) => [f.question, f.answer]),
  ]

  return wordCount(parts.join(' '))
}

describe('dated WOD page copy word count', () => {
  const formats: HyroxWodFormat[] = ['amrap', 'emom', '21-15-9', 'intervals']

  it.each(formats)('has at least 250 words of non-boilerplate text for %s', (format) => {
    expect(nonBoilerplateWordCount(format)).toBeGreaterThanOrEqual(WORD_COUNT_FLOOR)
  })
})
