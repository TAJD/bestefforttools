import { useSyncExternalStore } from 'react'
import { getDailyWodByDate, listDailyWodDates } from '@/lib/dailyWodArchive'
import { todayDateKey } from '@/lib/dailyHyroxWod'
import { Link } from '@/components/Link'

const noopSubscribe = () => () => {}

export function Home() {
  const dateKey = useSyncExternalStore(
    noopSubscribe,
    () => todayDateKey(),
    () => null
  )
  const daily = dateKey ? getDailyWodByDate(dateKey) : null
  const linkedDateKey = dateKey ? (listDailyWodDates()[0] ?? null) : null

  return (
    <main>
      <h1>Iron Volume</h1>
      <p data-testid="daily-wod-status">
        {dateKey ? (daily ? `Today's WOD seed: ${daily.seed}` : 'No WOD available') : 'Loading...'}
      </p>
      {linkedDateKey && (
        <nav>
          <Link href={`/hyrox-wod/${linkedDateKey}`}>Today&apos;s HYROX WOD</Link>
        </nav>
      )}
    </main>
  )
}
