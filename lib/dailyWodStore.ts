import { isDateKey } from './dailyDateKey'
import { getDailyHyroxWod, todayDateKey } from './dailyHyroxWod'
import type { DailyWodSnapshot } from './dailyWodArchive'

/**
 * Browser-side reader for the committed daily WOD snapshots. Each day is its
 * own lazily loaded chunk, so a page ships only the day it shows instead of
 * the whole archive. Route loaders preload that day before rendering, which
 * keeps the prerendered HTML and the first client render identical.
 * Node scripts and route heads keep using `dailyWodArchive.ts`.
 */
const FILES = import.meta.glob<DailyWodSnapshot>('/content/daily-wods/*.json', {
  import: 'default',
})

const pathFor = (dateKey: string) => `/content/daily-wods/${dateKey}.json`

const DATES = Object.keys(FILES)
  .map((file) => file.slice(file.lastIndexOf('/') + 1, -'.json'.length))
  .filter(isDateKey)
  .sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))

const loaded = new Map<string, DailyWodSnapshot>()

/** All snapshot dates, newest first. Reading the list loads no snapshot. */
export function listDailyWodDates(): string[] {
  return [...DATES]
}

export async function preloadDailyWod(dateKey: string | undefined): Promise<void> {
  if (!dateKey || !isDateKey(dateKey) || loaded.has(dateKey)) return
  const load = FILES[pathFor(dateKey)]
  if (load) loaded.set(dateKey, await load())
}

export function preloadLatestDailyWod(): Promise<void> {
  return preloadDailyWod(DATES[0])
}

/**
 * The preloaded snapshot for a date; otherwise today's WOD computed on the
 * fly so rollover never waits on the snapshot cron. Any other date is null.
 */
export function getDailyWodByDate(dateKey: string): DailyWodSnapshot | null {
  if (!isDateKey(dateKey)) return null
  const snapshot = loaded.get(dateKey)
  if (snapshot) return snapshot
  if (dateKey !== todayDateKey()) return null
  const { seed, setup, workout } = getDailyHyroxWod(dateKey)
  return {
    dateKey,
    seed,
    setup,
    workout,
    generatedAt: new Date().toISOString(),
    generatorVersion: 'computed',
  }
}
