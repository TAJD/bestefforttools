/**
 * Reader for committed daily WOD snapshots (content/daily-wods/, bundled at
 * build time via scripts/generate-daily-wod-archive.ts). Falls back to
 * computing today's WOD on the fly so rollover never waits on the snapshot
 * cron (GitHub schedules can lag up to ~1h).
 */
import { getDailyHyroxWod, todayDateKey, type DailyHyroxWod } from './dailyHyroxWod'
import { DAILY_WOD_SNAPSHOTS } from './dailyWodArchive.generated'

export interface DailyWodSnapshot extends DailyHyroxWod {
  generatedAt: string
  generatorVersion: string
}

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

/** All snapshot dates on disk, sorted descending (most recent first). */
export function listDailyWodDates(): string[] {
  const today = todayDateKey()
  return Object.keys(DAILY_WOD_SNAPSHOTS)
    .filter((dateKey) => dateKey <= today)
    .sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
}

/**
 * Returns the snapshot for a date if committed; otherwise computes today's
 * WOD deterministically (never persisted here — the cron owns persistence);
 * any other missing past date returns null.
 */
export function getDailyWodByDate(dateKey: string): DailyWodSnapshot | null {
  if (!DATE_KEY_RE.test(dateKey)) return null
  const snapshot = DAILY_WOD_SNAPSHOTS[dateKey]
  if (snapshot) {
    return snapshot
  }
  if (dateKey === todayDateKey()) {
    const { dateKey: dk, seed, setup, workout } = getDailyHyroxWod(dateKey)
    return {
      dateKey: dk,
      seed,
      setup,
      workout,
      generatedAt: new Date().toISOString(),
      generatorVersion: 'computed',
    }
  }
  return null
}

/** Most recent n snapshots (including today's computed fallback), newest first. */
export function getLatestDailyWods(n: number): DailyWodSnapshot[] {
  const dates = new Set(listDailyWodDates())
  dates.add(todayDateKey())
  const sorted = [...dates].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0)).slice(0, n)
  return sorted.map((d) => getDailyWodByDate(d)).filter((s): s is DailyWodSnapshot => s !== null)
}
