import { getDailyWodByDate, listDailyWodDates } from '@/lib/dailyWodArchive'
import { JsonLdSchema } from '@/components/JsonLdSchema'
import { HomePageContent } from '../components/HomePageContent'
import { DailyHyroxWod } from '../components/DailyHyroxWod'

export function Home() {
  const daily = getDailyWodByDate(listDailyWodDates()[0])

  return (
    <>
      <HomePageContent dailyWodSlot={<DailyHyroxWod className="h-full" daily={daily} />} />
      <JsonLdSchema />
    </>
  )
}
