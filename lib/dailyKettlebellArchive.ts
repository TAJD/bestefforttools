import {
  getDailyKettlebellComplex,
  todayDateKey,
  type DailyKettlebellComplex,
} from './dailyKettlebellComplex'
import { DAILY_KETTLEBELL_SNAPSHOTS } from './dailyKettlebellArchive.generated'

export interface DailyKettlebellSnapshot extends DailyKettlebellComplex {
  generatedAt: string
  generatorVersion: string
}

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

/** All snapshot dates on disk, sorted descending (most recent first). */
export function listDailyKettlebellDates(): string[] {
  return Object.keys(DAILY_KETTLEBELL_SNAPSHOTS).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
}

/**
 * Returns the committed snapshot for a date; otherwise computes today's
 * complex deterministically so rollover never waits on the snapshot cron.
 * Any other missing date returns null.
 */
export function getDailyKettlebellByDate(dateKey: string): DailyKettlebellSnapshot | null {
  if (!DATE_KEY_RE.test(dateKey)) return null
  const snapshot = DAILY_KETTLEBELL_SNAPSHOTS[dateKey]
  if (snapshot) return snapshot
  if (dateKey === todayDateKey()) {
    return {
      ...getDailyKettlebellComplex(dateKey),
      generatedAt: new Date().toISOString(),
      generatorVersion: 'computed',
    }
  }
  return null
}
