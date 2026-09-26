import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getDailyHyroxWod, todayDateKey } from './dailyHyroxWod'

describe('dailyWodArchive', () => {
  const today = todayDateKey()
  const pastSnapshotDate = '2020-01-01'
  const pastMissingDate = '2020-01-02'

  beforeEach(() => {
    vi.resetModules()
    const snapshot = {
      ...getDailyHyroxWod(pastSnapshotDate),
      generatedAt: '2020-01-01T00:05:00.000Z',
      generatorVersion: '1',
    }
    vi.doMock('./dailyWodArchive.generated', () => ({
      DAILY_WOD_SNAPSHOTS: { [pastSnapshotDate]: snapshot },
    }))
  })

  afterEach(() => {
    vi.doUnmock('./dailyWodArchive.generated')
  })

  it('returns the committed snapshot when one exists (snapshot-hit)', async () => {
    const { getDailyWodByDate } = await import('./dailyWodArchive')
    const result = getDailyWodByDate(pastSnapshotDate)
    expect(result).not.toBeNull()
    expect(result?.dateKey).toBe(pastSnapshotDate)
    expect(result?.generatorVersion).toBe('1')
  })

  it("computes today's WOD on the fly when no snapshot exists (today-fallback)", async () => {
    const { getDailyWodByDate } = await import('./dailyWodArchive')
    const result = getDailyWodByDate(today)
    expect(result).not.toBeNull()
    expect(result?.dateKey).toBe(today)
    expect(result?.generatorVersion).toBe('computed')
  })

  it('returns null for a past date with no snapshot (past-miss)', async () => {
    const { getDailyWodByDate } = await import('./dailyWodArchive')
    expect(getDailyWodByDate(pastMissingDate)).toBeNull()
  })

  it('rejects a malformed dateKey', async () => {
    const { getDailyWodByDate } = await import('./dailyWodArchive')
    expect(getDailyWodByDate('../../../../etc/passwd')).toBeNull()
    expect(getDailyWodByDate('2020-01-01/../../secrets')).toBeNull()
    expect(getDailyWodByDate('2026-13-40')).toBeNull()
  })

  it('lists snapshot dates sorted descending', async () => {
    const { listDailyWodDates } = await import('./dailyWodArchive')
    expect(listDailyWodDates()).toContain(pastSnapshotDate)
    expect(listDailyWodDates()).toEqual([...listDailyWodDates()].sort().reverse())
  })

  it('getLatestDailyWods includes today even with no other snapshots nearby', async () => {
    const { getLatestDailyWods } = await import('./dailyWodArchive')
    const latest = getLatestDailyWods(30)
    expect(latest.some((s) => s.dateKey === today)).toBe(true)
  })
})

describe('IV-350: daily WOD snapshots have no gaps', () => {
  it('missingSnapshotDates lists every date after the latest snapshot up to today, plus holes', async () => {
    const { missingSnapshotDates } = await import('./dailyWodBackfill')
    expect(missingSnapshotDates(['2026-09-01', '2026-09-02', '2026-09-04'], '2026-09-06')).toEqual([
      '2026-09-03',
      '2026-09-05',
      '2026-09-06',
    ])
    expect(missingSnapshotDates([], '2026-09-06')).toEqual(['2026-09-06'])
    expect(missingSnapshotDates(['2026-12-31'], '2027-01-01')).toEqual(['2027-01-01'])
  })

  it('committed snapshots are contiguous from the first to the latest', async () => {
    const fs = await import('node:fs')
    const path = await import('node:path')
    const dates = fs
      .readdirSync(path.join(process.cwd(), 'content', 'daily-wods'))
      .filter((f) => /^\d{4}-\d{2}-\d{2}\.json$/.test(f))
      .map((f) => f.slice(0, 10))
      .sort()
    const { missingSnapshotDates } = await import('./dailyWodBackfill')
    expect(missingSnapshotDates(dates, dates[dates.length - 1])).toEqual([])
  })
})
