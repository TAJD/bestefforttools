import { useMemo, useSyncExternalStore } from 'react'
import { getDailyWodByDate, listDailyWodDates, type DailyWodSnapshot } from './dailyWodArchive'
import { todayDateKey } from './dailyHyroxWod'

function subscribe(): () => void {
  return () => {}
}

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
  const date = useSyncExternalStore(subscribe, clientDate, latestBuiltDate)
  return useMemo(
    () => ({
      daily: date ? (getDailyWodByDate(date) ?? null) : null,
      hasDatedPage: date !== null && listDailyWodDates().includes(date),
    }),
    [date]
  )
}
