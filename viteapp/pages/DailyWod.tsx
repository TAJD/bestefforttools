import { getDailyWodByDate } from '@/lib/dailyWodArchive'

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
    </main>
  )
}
