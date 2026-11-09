import { describe, expect, it } from 'vitest'
import * as wods from './dailyWodStore'
import * as kettlebell from './dailyKettlebellStore'

describe.each([
  ['daily WOD', wods.listDailyWodDates, wods.preloadDailyWod, wods.getDailyWodByDate],
  [
    'daily kettlebell',
    kettlebell.listDailyKettlebellDates,
    kettlebell.preloadDailyKettlebell,
    kettlebell.getDailyKettlebellSnapshot,
  ],
] as const)('%s store', (_, list, preload, get) => {
  it('lists committed dates newest first without loading any snapshot', () => {
    const dates = list()
    expect(dates.length).toBeGreaterThan(0)
    expect(dates).toEqual([...dates].sort().reverse())
    expect(get(dates[dates.length - 1])).toBeNull()
  })

  it('returns a snapshot only once its day is preloaded', async () => {
    const oldest = list()[list().length - 1]
    await preload(oldest)
    expect(get(oldest)?.dateKey).toBe(oldest)
  })

  it('ignores malformed and unknown dates', async () => {
    await preload('../../etc/passwd')
    await preload('1999-01-01')
    expect(get('../../etc/passwd')).toBeNull()
    expect(get('1999-01-01')).toBeNull()
  })
})
