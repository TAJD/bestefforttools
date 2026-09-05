import { getDailyWodByDate } from '@/lib/dailyWodArchive'
import { todayDateKey } from '@/lib/dailyHyroxWod'

export function Home() {
  const daily = getDailyWodByDate(todayDateKey())

  return (
    <main>
      <h1>Iron Volume</h1>
      <p data-testid="daily-wod-status">
        {daily ? `Today's WOD seed: ${daily.seed}` : 'No WOD available'}
      </p>
    </main>
  )
}
