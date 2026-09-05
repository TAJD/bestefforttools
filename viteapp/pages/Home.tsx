import { useSyncExternalStore } from 'react'
import { getDailyWodByDate } from '@/lib/dailyWodArchive'
import { todayDateKey } from '@/lib/dailyHyroxWod'

const noopSubscribe = () => () => {}

export function Home() {
  const dateKey = useSyncExternalStore(
    noopSubscribe,
    () => todayDateKey(),
    () => null
  )
  const daily = dateKey ? getDailyWodByDate(dateKey) : null

  return (
    <main>
      <h1>Iron Volume</h1>
      <p data-testid="daily-wod-status">
        {dateKey ? (daily ? `Today's WOD seed: ${daily.seed}` : 'No WOD available') : 'Loading...'}
      </p>
    </main>
  )
}
