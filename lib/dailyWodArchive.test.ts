import { existsSync, mkdirSync, renameSync, rmSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { getDailyHyroxWod, todayDateKey } from './dailyHyroxWod'

const ARCHIVE_DIR = path.join(process.cwd(), 'content', 'daily-wods')

describe('dailyWodArchive', () => {
  const today = todayDateKey()
  const pastSnapshotDate = '2020-01-01'
  const pastMissingDate = '2020-01-02'
  const todaySnapshotPath = path.join(ARCHIVE_DIR, `${today}.json`)
  const todaySnapshotBackupPath = `${todaySnapshotPath}.bak`

  beforeEach(() => {
    mkdirSync(ARCHIVE_DIR, { recursive: true })
    if (existsSync(todaySnapshotPath)) {
      renameSync(todaySnapshotPath, todaySnapshotBackupPath)
    }
    const snapshot = {
      ...getDailyHyroxWod(pastSnapshotDate),
      generatedAt: '2020-01-01T00:05:00.000Z',
      generatorVersion: '1',
    }
    writeFileSync(
      path.join(ARCHIVE_DIR, `${pastSnapshotDate}.json`),
      JSON.stringify(snapshot, null, 2)
    )
    vi.resetModules()
  })

  afterEach(() => {
    rmSync(path.join(ARCHIVE_DIR, `${pastSnapshotDate}.json`), { force: true })
    if (existsSync(todaySnapshotBackupPath)) {
      renameSync(todaySnapshotBackupPath, todaySnapshotPath)
    }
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

  it('rejects a dateKey shaped for path traversal instead of touching the filesystem outside the archive dir', async () => {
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
