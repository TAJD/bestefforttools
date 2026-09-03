import { JsonLdSchema } from '@/components/JsonLdSchema'
import { HomePageContent } from '@/components/HomePageContent'
import { DailyHyroxWod } from '@/components/DailyHyroxWod'
import { seoConfigs } from '@/lib/seoConfigs'
import { getDailyWodByDate } from '@/lib/dailyWodArchive'
import { todayDateKey } from '@/lib/dailyHyroxWod'

export const revalidate = 3600
export const metadata = seoConfigs.home

export default function Home() {
  const daily = getDailyWodByDate(todayDateKey())

  return (
    <>
      <HomePageContent dailyWodSlot={<DailyHyroxWod className="h-full" daily={daily} />} />
      <JsonLdSchema />
    </>
  )
}
