import { describe, it, expect } from 'vitest'
import { getDailyHyroxWod, todayDateKey } from './dailyHyroxWod'
import { generateHyroxWod } from './hyroxWodGenerator'
import { decodeWodSetup, encodeWodSetup } from './hyroxWodSetupLink'
import { HYROX_EXERCISES } from './hyroxExerciseData'
import { isValidSeed, rngFromSeed } from './seededRng'

describe('getDailyHyroxWod', () => {
  it('is deterministic for a given date', () => {
    const a = getDailyHyroxWod('2026-09-01')
    const b = getDailyHyroxWod('2026-09-01')
    expect(a).toEqual(b)
  })

  it('changes from one day to the next', () => {
    const days = ['2026-09-01', '2026-09-02', '2026-09-03', '2026-09-04', '2026-09-05']
    const seeds = new Set(days.map((d) => getDailyHyroxWod(d).seed))
    expect(seeds.size).toBe(days.length)
  })

  it('produces a share-valid seed and a station count the format accepts', () => {
    for (let day = 1; day <= 28; day++) {
      const daily = getDailyHyroxWod(`2026-10-${String(day).padStart(2, '0')}`)
      expect(isValidSeed(daily.seed)).toBe(true)
      const max = daily.setup.format === '21-15-9' ? 3 : 4
      expect(daily.setup.exerciseIds.length).toBeGreaterThanOrEqual(2)
      expect(daily.setup.exerciseIds.length).toBeLessThanOrEqual(max)
      expect(new Set(daily.setup.exerciseIds).size).toBe(daily.setup.exerciseIds.length)
    }
  })

  it('replays to the same workout through the permalink + API seed path', () => {
    const daily = getDailyHyroxWod('2026-09-01')
    const decoded = decodeWodSetup(new URLSearchParams(encodeWodSetup(daily.setup)))
    expect(decoded.seed).toBe(daily.seed)
    const exercises = HYROX_EXERCISES.filter((ex) => decoded.exerciseIds!.includes(ex.id))
    const replayed = generateHyroxWod(
      { ...decoded, format: decoded.format!, exercises },
      rngFromSeed(decoded.seed!)
    )
    expect(replayed).toEqual(daily.workout)
  })

  it('defaults to today in UTC', () => {
    expect(todayDateKey(new Date('2026-09-01T23:30:00-05:00'))).toBe('2026-09-02')
    expect(getDailyHyroxWod().dateKey).toBe(todayDateKey())
  })
})
