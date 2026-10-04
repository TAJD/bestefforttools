import { useMemo, useSyncExternalStore } from 'react'
import {
  getDailyKettlebellByDate,
  listDailyKettlebellDates,
  type DailyKettlebellSnapshot,
} from './dailyKettlebellArchive'
import { todayDateKey } from './dailyDateKey'

function subscribe(): () => void {
  return () => {}
}

function latestBuiltDate(): string | null {
  return listDailyKettlebellDates()[0] ?? null
}

function clientDate(): string | null {
  const built = latestBuiltDate()
  const today = todayDateKey()
  return built && built >= today ? built : today
}

export interface CurrentDailyKettlebell {
  daily: DailyKettlebellSnapshot | null
  hasDatedPage: boolean
}

export function useCurrentDailyKettlebell(): CurrentDailyKettlebell {
  const date = useSyncExternalStore(subscribe, clientDate, latestBuiltDate)
  return useMemo(
    () => ({
      daily: date ? (getDailyKettlebellByDate(date) ?? null) : null,
      hasDatedPage: date !== null && listDailyKettlebellDates().includes(date),
    }),
    [date]
  )
}
