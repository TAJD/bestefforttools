import { isDateKey } from './dailyDateKey'
import type { DailyKettlebellSnapshot } from './dailyKettlebellSnapshots'

/**
 * Browser-side reader for the committed daily kettlebell snapshots, one lazily
 * loaded chunk per day (see `dailyWodStore.ts` for the rationale). Route
 * heads keep using `dailyKettlebellSnapshots.ts`.
 */
const FILES = import.meta.glob<DailyKettlebellSnapshot>('/content/daily-kettlebell-wods/*.json', {
  import: 'default',
})

const pathFor = (dateKey: string) => `/content/daily-kettlebell-wods/${dateKey}.json`

const DATES = Object.keys(FILES)
  .map((file) => file.slice(file.lastIndexOf('/') + 1, -'.json'.length))
  .filter(isDateKey)
  .sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))

const loaded = new Map<string, DailyKettlebellSnapshot>()

/** All snapshot dates, newest first. Reading the list loads no snapshot. */
export function listDailyKettlebellDates(): string[] {
  return [...DATES]
}

export async function preloadDailyKettlebell(dateKey: string | undefined): Promise<void> {
  if (!dateKey || !isDateKey(dateKey) || loaded.has(dateKey)) return
  const load = FILES[pathFor(dateKey)]
  if (load) loaded.set(dateKey, await load())
}

export function preloadLatestDailyKettlebell(): Promise<void> {
  return preloadDailyKettlebell(DATES[0])
}

/** The preloaded snapshot for a date, or null. */
export function getDailyKettlebellSnapshot(dateKey: string): DailyKettlebellSnapshot | null {
  if (!isDateKey(dateKey)) return null
  return loaded.get(dateKey) ?? null
}
