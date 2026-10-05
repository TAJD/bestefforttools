import { isDateKey } from './dailyDateKey'
import type { DailyKettlebellComplex } from './dailyKettlebellComplex'
import { DAILY_KETTLEBELL_SNAPSHOTS } from './dailyKettlebellArchive.generated'

export interface DailyKettlebellSnapshot extends DailyKettlebellComplex {
  generatedAt: string
  generatorVersion: string
}

/** All snapshot dates on disk, sorted descending (most recent first). */
export function listDailyKettlebellDates(): string[] {
  return Object.keys(DAILY_KETTLEBELL_SNAPSHOTS).sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
}

export function getDailyKettlebellSnapshot(dateKey: string): DailyKettlebellSnapshot | null {
  if (!isDateKey(dateKey)) return null
  return DAILY_KETTLEBELL_SNAPSHOTS[dateKey] ?? null
}
