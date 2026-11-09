import { useMemo, useSyncExternalStore } from 'react'
import type { DailyWodSnapshot } from './dailyWodArchive'
import { getDailyWodByDate, listDailyWodDates } from './dailyWodStore'
import { todayDateKey } from './dailyHyroxWod'
import { subscribeToDayChange } from './dailyDateKey'

function latestBuiltDate(): string | null {
  return listDailyWodDates()[0] ?? null
}

function clientDate(): string | null {
  const built = latestBuiltDate()
  const today = todayDateKey()
  return built && built >= today ? built : today
}

export interface CurrentDailyWod {
  daily: DailyWodSnapshot | null
  hasDatedPage: boolean
}

export function useCurrentDailyWod(): CurrentDailyWod {
  const date = useSyncExternalStore(subscribeToDayChange, clientDate, latestBuiltDate)
  return useMemo(
    () => ({
      daily: date ? (getDailyWodByDate(date) ?? null) : null,
      hasDatedPage: date !== null && listDailyWodDates().includes(date),
    }),
    [date]
  )
}
