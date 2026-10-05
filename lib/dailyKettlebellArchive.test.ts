import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getDailyKettlebellComplex } from './dailyKettlebellComplex'
import { todayDateKey } from './dailyDateKey'

describe('dailyKettlebellArchive', () => {
  const today = todayDateKey()
  const pastSnapshotDate = '2020-01-01'
  const pastMissingDate = '2020-01-02'

  beforeEach(() => {
    vi.resetModules()
    const snapshot = {
      ...getDailyKettlebellComplex(pastSnapshotDate),
      generatedAt: '2020-01-01T00:05:00.000Z',
      generatorVersion: '1',
    }
    vi.doMock('./dailyKettlebellArchive.generated', () => ({
      DAILY_KETTLEBELL_SNAPSHOTS: { [pastSnapshotDate]: snapshot },
    }))
  })

  afterEach(() => {
    vi.doUnmock('./dailyKettlebellArchive.generated')
  })

  it('returns the committed snapshot when one exists', async () => {
    const { getDailyKettlebellByDate } = await import('./dailyKettlebellArchive')
    const result = getDailyKettlebellByDate(pastSnapshotDate)
    expect(result?.dateKey).toBe(pastSnapshotDate)
    expect(result?.generatorVersion).toBe('1')
  })

  it("computes today's complex on the fly when no snapshot exists", async () => {
    const { getDailyKettlebellByDate } = await import('./dailyKettlebellArchive')
    const result = getDailyKettlebellByDate(today)
    expect(result?.dateKey).toBe(today)
    expect(result?.generatorVersion).toBe('computed')
  })

  it('returns null for a past date with no snapshot', async () => {
    const { getDailyKettlebellByDate } = await import('./dailyKettlebellArchive')
    expect(getDailyKettlebellByDate(pastMissingDate)).toBeNull()
  })

  it('rejects a malformed date key', async () => {
    const { getDailyKettlebellByDate } = await import('./dailyKettlebellArchive')
    expect(getDailyKettlebellByDate('../../../../etc/passwd')).toBeNull()
    expect(getDailyKettlebellByDate('2026-13-40')).toBeNull()
  })

  it('lists snapshot dates newest first', async () => {
    const { listDailyKettlebellDates } = await import('./dailyKettlebellArchive')
    expect(listDailyKettlebellDates()).toContain(pastSnapshotDate)
    expect(listDailyKettlebellDates()).toEqual([...listDailyKettlebellDates()].sort().reverse())
  })
})
