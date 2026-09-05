import Link from '@/components/Link'
import { PageTitle } from '@/components/ui/page-title'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { DailyHyroxWod } from '@/components/DailyHyroxWod'
import { FaqSection } from '@/components/FaqSection'
import { seoConfigs, hyroxWodFeedAlternates } from '@/lib/seoConfigs'
import {
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import { getDailyWodByDate, listDailyWodDates } from '@/lib/dailyWodArchive'
import { todayDateKey } from '@/lib/dailyHyroxWod'
import config from '@/config'
import { HYROX_WOD_FAQS } from './faqs'

export const revalidate = 3600
export const metadata = {
  ...seoConfigs.hyroxWod,
  alternates: {
    ...seoConfigs.hyroxWod.alternates,
    types: {
      ...seoConfigs.hyroxWod.alternates?.types,
      'application/rss+xml': hyroxWodFeedAlternates,
    },
  },
}

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

const structuredData = softwareApplicationStructuredData({
  name: 'HYROX Workout of the Day',
  description:
    'A free daily HYROX-style WOD — the same session for everyone, refreshed every day at midnight UTC.',
  url: `${config.appUrl}/hyrox-wod`,
  category: 'HYROX Training',
})

const faqData = faqStructuredData(HYROX_WOD_FAQS)

const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'HYROX Workout of the Day', url: `${config.appUrl}/hyrox-wod` },
])

export default function HyroxWodPage() {
  const today = todayDateKey()
  const daily = getDailyWodByDate(today)
  const previousDates = listDailyWodDates()
    .filter((dateKey) => dateKey !== today)
    .slice(0, 7)

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        <Breadcrumbs items={[{ label: 'HYROX Workout of the Day', href: '/hyrox-wod' }]} />

        <PageTitle title="HYROX Workout of the Day" />

        <DailyHyroxWod daily={daily} />

        {previousDates.length > 0 && (
          <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
            <h2 className="mb-3 text-lg font-semibold text-fg">Previous WODs</h2>
            <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {previousDates.map((dateKey) => (
                <li key={dateKey}>
                  <Link
                    href={`/hyrox-wod/${dateKey}`}
                    className="flex min-h-[44px] items-center justify-center rounded-none border border-ink px-3 py-2 text-center text-sm text-fg hover:bg-surface-2 dark:border-bone dark:hover:bg-ink-2"
                  >
                    {DATE_FORMAT.format(new Date(`${dateKey}T00:00:00Z`))}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
          <p className="text-sm leading-relaxed text-fg">
            A HYROX WOD is a training session built around the same eight stations that make up the
            race itself — ski erg, sled push, sled pull, burpee broad jumps, rowing, farmers carry,
            sandbag lunges, and wall balls — arranged into a classic conditioning format rather than
            the exact race sequence. This page publishes one shared WOD every day: the format,
            station selection, and every prescription are the same for every visitor, derived from
            the calendar date rather than a random click, so it works as a daily benchmark you can
            compare notes on with a training partner.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            Slot the daily WOD in as a fixed session on a day when you don&apos;t want to make
            programming decisions — a Wednesday conditioning slot, an accessory day, or a
            no-thinking session between two heavier lifting days. Because the format rotates through
            AMRAP, EMOM, 21-15-9, and Intervals across the week, you get variety without having to
            plan it yourself, and every station stays within the volumes real HYROX programming
            actually uses.
          </p>
          <p className="mt-3 text-sm leading-relaxed text-fg">
            The four formats train different qualities. AMRAP rewards pacing under fatigue — go out
            too hot and the back half falls apart. EMOM forces you to finish each station with time
            to spare, building the ability to recover mid-session the way you must between HYROX
            stations on race day. 21-15-9 is a sprint against descending volume, testing how fast
            you can move heavy or awkward loads while still fresh. Intervals fix the work/rest ratio
            so you can focus purely on output within each block. Want to build your own instead of
            taking today&apos;s? Use the{' '}
            <Link href="/hyrox-workout-generator" className="text-fg underline hover:no-underline">
              HYROX Workout Generator
            </Link>
            .
          </p>
        </div>

        <div className="flex flex-wrap gap-3 text-sm text-fg">
          <Link
            href="/hyrox-workout-generator"
            className="rounded-none border border-ink px-3 py-2 hover:bg-surface-2 dark:border-bone dark:hover:bg-ink-2"
          >
            Build a custom HYROX WOD →
          </Link>
          <Link
            href="/hyrox-pacing-calculator"
            className="rounded-none border border-ink px-3 py-2 hover:bg-surface-2 dark:border-bone dark:hover:bg-ink-2"
          >
            HYROX Pacing Calculator →
          </Link>
        </div>

        <FaqSection faqs={HYROX_WOD_FAQS} headingId="hyrox-wod-faq-heading" />
      </div>
    </>
  )
}
