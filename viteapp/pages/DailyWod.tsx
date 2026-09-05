import { getDailyWodByDate } from '@/lib/dailyWodArchive'
import { Link } from '@/components/Link'

export function DailyWod({ params }: { params: Record<string, string> }) {
  const daily = getDailyWodByDate(params.date)
  if (!daily) {
    return (
      <main>
        <h1>Not found</h1>
      </main>
    )
  }

  return (
    <main>
      <h1>Hyrox WOD — {daily.dateKey}</h1>
      <p>Seed: {daily.seed}</p>
      <Link href="/">Home</Link>
    </main>
  )
}
