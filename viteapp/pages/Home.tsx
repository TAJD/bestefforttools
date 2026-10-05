import { useCurrentDailyKettlebell } from '@/lib/useCurrentDailyKettlebell'
import { JsonLdSchema } from '@/components/JsonLdSchema'
import { Link } from '@/components/Link'
import { HomePageContent } from '../components/HomePageContent'
import { DailyKettlebellCard } from '../components/DailyKettlebellCard'

export function Home() {
  const { daily, hasDatedPage } = useCurrentDailyKettlebell()

  return (
    <>
      <HomePageContent
        dailyWodSlot={
          <div className="flex h-full flex-col gap-3">
            <DailyKettlebellCard className="flex-1" daily={daily} hasDatedPage={hasDatedPage} />
            <Link
              href="/hyrox-wod"
              className="inline-flex min-h-[44px] items-center font-mono text-[11px] font-bold uppercase tracking-widest text-fg hover:underline"
            >
              Today&apos;s HYROX WOD →
            </Link>
          </div>
        }
      />
      <JsonLdSchema />
    </>
  )
}
