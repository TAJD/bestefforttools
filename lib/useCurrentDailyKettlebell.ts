import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import type { DailyKettlebellSnapshot } from './dailyKettlebellSnapshots'
import { getDailyKettlebellSnapshot, listDailyKettlebellDates } from './dailyKettlebellStore'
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
  const snapshot = date ? getDailyKettlebellSnapshot(date) : null
  const [computed, setComputed] = useState<DailyKettlebellSnapshot | null>(null)

  useEffect(() => {
    if (!date || snapshot || date !== todayDateKey()) return
    let cancelled = false
    void import('./dailyKettlebellComplex').then(({ getDailyKettlebellComplex }) => {
      if (cancelled) return
      setComputed({
        ...getDailyKettlebellComplex(date),
        generatedAt: new Date().toISOString(),
        generatorVersion: 'computed',
      })
    })
    return () => {
      cancelled = true
    }
  }, [date, snapshot])

  return useMemo(() => {
    const latest = latestBuiltDate()
    const daily =
      snapshot ??
      (computed && computed.dateKey === date ? computed : null) ??
      (latest ? getDailyKettlebellSnapshot(latest) : null)
    return {
      daily,
      hasDatedPage: daily !== null && listDailyKettlebellDates().includes(daily.dateKey),
    }
  }, [date, snapshot, computed])
}
