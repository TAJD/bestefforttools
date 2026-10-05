import { getDailyKettlebellComplex } from './dailyKettlebellComplex'
import { todayDateKey } from './dailyDateKey'
import {
  getDailyKettlebellSnapshot,
  type DailyKettlebellSnapshot,
} from './dailyKettlebellSnapshots'

export { listDailyKettlebellDates } from './dailyKettlebellSnapshots'
export type { DailyKettlebellSnapshot }

/**
 * Returns the committed snapshot for a date; otherwise computes today's
 * complex deterministically so rollover never waits on the snapshot cron.
 * Any other missing date returns null.
 */
export function getDailyKettlebellByDate(dateKey: string): DailyKettlebellSnapshot | null {
  const snapshot = getDailyKettlebellSnapshot(dateKey)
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
