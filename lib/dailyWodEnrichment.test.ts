import { describe, expect, it } from 'vitest'

import { getDailyHyroxWod } from './dailyHyroxWod'
import { enrichDailyWod } from './dailyWodEnrichment'
import { generateHyroxWod } from './hyroxWodGenerator'
import { HYROX_EXERCISES } from './hyroxExerciseData'
import { rngFromSeed } from './seededRng'
import type { HyroxWodFormat } from '@/types/hyrox'

const EXERCISES = HYROX_EXERCISES.slice(0, 3)

function buildSetup(format: HyroxWodFormat) {
  return {
    format,
    exerciseIds: EXERCISES.map((ex) => ex.id),
  }
}

describe('enrichDailyWod', () => {
  const formats: HyroxWodFormat[] = ['amrap', 'emom', '21-15-9', 'intervals']

  it.each(formats)('produces a complete enrichment for %s', (format) => {
    const setup = buildSetup(format)
    const workout = generateHyroxWod({ ...setup, exercises: EXERCISES }, rngFromSeed('test-seed'))
    const enrichment = enrichDailyWod(workout, setup, '1 September 2026')

    expect(enrichment.splitTargets.length).toBeGreaterThan(0)
    for (const target of enrichment.splitTargets) {
      expect(target.targetSeconds).toBeGreaterThan(0)
      expect(target.basis.length).toBeGreaterThan(0)
    }
    expect(enrichment.estimatedMinutes).toBeGreaterThan(0)
    expect(enrichment.scalingNotes.length).toBe(enrichment.splitTargets.length)
    expect(enrichment.formatCue.length).toBeGreaterThan(0)
    expect(enrichment.faqs.length).toBe(3)
  })

  it('is deterministic for the same workout input', () => {
    const setup = buildSetup('amrap')
    const workout = generateHyroxWod({ ...setup, exercises: EXERCISES }, rngFromSeed('same-seed'))
    const first = enrichDailyWod(workout, setup, '1 September 2026')
    const second = enrichDailyWod(workout, setup, '1 September 2026')
    expect(second).toEqual(first)
  })

  it('matches a snapshot for a fixed daily WOD date', () => {
    const { workout, setup } = getDailyHyroxWod('2026-09-01')
    const enrichment = enrichDailyWod(workout, setup, '1 September 2026')
    expect(enrichment).toMatchSnapshot()
  })
})
