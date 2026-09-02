/**
 * Server-only reader for committed daily WOD snapshots in content/daily-wods/.
 * Falls back to computing today's WOD on the fly so rollover never waits on
 * the snapshot cron (GitHub schedules can lag up to ~1h).
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'

import { getDailyHyroxWod, todayDateKey, type DailyHyroxWod } from './dailyHyroxWod'

export interface DailyWodSnapshot extends DailyHyroxWod {
  generatedAt: string
  generatorVersion: string
}

const ARCHIVE_DIR = path.join(process.cwd(), 'content', 'daily-wods')
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

/** All snapshot dates on disk, sorted descending (most recent first). */
export function listDailyWodDates(): string[] {
  if (!existsSync(ARCHIVE_DIR)) return []
  const today = todayDateKey()
  return readdirSync(ARCHIVE_DIR)
    .filter((f) => f.endsWith('.json') && DATE_KEY_RE.test(f.slice(0, -5)))
    .map((f) => f.slice(0, -5))
    .filter((dateKey) => dateKey <= today)
    .sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
}

function readSnapshot(dateKey: string): DailyWodSnapshot {
  const raw = readFileSync(path.join(ARCHIVE_DIR, `${dateKey}.json`), 'utf-8')
  return JSON.parse(raw) as DailyWodSnapshot
}

/**
 * Returns the snapshot for a date if committed; otherwise computes today's
 * WOD deterministically (never persisted here — the cron owns persistence);
 * any other missing past date returns null.
 */
export function getDailyWodByDate(dateKey: string): DailyWodSnapshot | null {
  if (!DATE_KEY_RE.test(dateKey)) return null
  const snapshotPath = path.join(ARCHIVE_DIR, `${dateKey}.json`)
  if (existsSync(snapshotPath)) {
    return readSnapshot(dateKey)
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
