import { useCurrentDailyWod } from '@/lib/useCurrentDailyWod'
import { JsonLdSchema } from '@/components/JsonLdSchema'
import { HomePageContent } from '../components/HomePageContent'
import { DailyHyroxWod } from '../components/DailyHyroxWod'

export function Home() {
  const { daily, hasDatedPage } = useCurrentDailyWod()

  return (
    <>
      <HomePageContent
        dailyWodSlot={
          <DailyHyroxWod className="h-full" daily={daily} hasDatedPage={hasDatedPage} />
        }
      />
      <JsonLdSchema />
    </>
  )
}
