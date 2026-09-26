import { PageTitle } from '@/components/ui/page-title'
import { Link } from '@/components/Link'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FaqSection } from '@/components/FaqSection'
import { WodOutput } from '@/components/hyrox/WodOutput'
import { listDailyWodDates } from '@/lib/dailyWodArchive'
import { useCurrentDailyWod } from '@/lib/useCurrentDailyWod'
import { buildHyroxWodShareSpec } from '@/lib/hyroxWodSharePayload'
import {
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { HYROX_WOD_FAQS } from './hyroxWodFaqs'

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

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

export function HyroxWod() {
  const { daily, hasDatedPage } = useCurrentDailyWod()
  const previousDates = listDailyWodDates()
    .filter((dateKey) => dateKey !== daily?.dateKey)
    .slice(0, 7)
  const badge = daily
    ? buildHyroxWodShareSpec({
        workout: daily.workout,
        format: daily.setup.format,
        exerciseIds: daily.setup.exerciseIds,
        durationMinutes: daily.setup.durationMinutes!,
        intervalSeconds: daily.setup.intervalSeconds!,
        workSeconds: daily.setup.workSeconds!,
        restSeconds: daily.setup.restSeconds!,
        totalRounds: daily.setup.totalRounds!,
        seed: daily.seed,
      }).card.badge
    : null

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
      <main>
        <nav>
          <Link href="/">Home</Link>
        </nav>
        <Breadcrumbs items={[{ label: 'HYROX Workout of the Day', href: '/hyrox-wod' }]} />
        <PageTitle title="HYROX Workout of the Day" />

        {daily ? (
          <section>
            <h2>{badge}</h2>
            <WodOutput workout={daily.workout} />
            {hasDatedPage && (
              <p>
                <Link href={`/hyrox-wod/${daily.dateKey}`}>Open &amp; share</Link>
              </p>
            )}
          </section>
        ) : (
          <p>No WOD available for today.</p>
        )}

        {previousDates.length > 0 && (
          <section>
            <h2>Previous WODs</h2>
            <ul>
              {previousDates.map((dateKey) => (
                <li key={dateKey}>
                  <Link href={`/hyrox-wod/${dateKey}`}>
                    {DATE_FORMAT.format(new Date(`${dateKey}T00:00:00Z`))}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <p>
            A HYROX WOD is a training session built around the same eight stations that make up the
            race itself — ski erg, sled push, sled pull, burpee broad jumps, rowing, farmers carry,
            sandbag lunges, and wall balls — arranged into a classic conditioning format rather than
            the exact race sequence. This page publishes one shared WOD every day: the format,
            station selection, and every prescription are the same for every visitor, derived from
            the calendar date rather than a random click, so it works as a daily benchmark you can
            compare notes on with a training partner.
          </p>
          <p>
            Slot the daily WOD in as a fixed session on a day when you don&apos;t want to make
            programming decisions — a Wednesday conditioning slot, an accessory day, or a
            no-thinking session between two heavier lifting days. Because the format rotates through
            AMRAP, EMOM, 21-15-9, and Intervals across the week, you get variety without having to
            plan it yourself, and every station stays within the volumes real HYROX programming
            actually uses.
          </p>
          <p>
            The four formats train different qualities. AMRAP rewards pacing under fatigue — go out
            too hot and the back half falls apart. EMOM forces you to finish each station with time
            to spare, building the ability to recover mid-session the way you must between HYROX
            stations on race day. 21-15-9 is a sprint against descending volume, testing how fast
            you can move heavy or awkward loads while still fresh. Intervals fix the work/rest ratio
            so you can focus purely on output within each block. Want to build your own instead of
            taking today&apos;s? Use the{' '}
            <Link href="/hyrox-workout-generator">HYROX Workout Generator</Link>.
          </p>
        </section>

        <p>
          <Link href="/hyrox-workout-generator">Build a custom HYROX WOD →</Link>{' '}
          <Link href="/hyrox-pacing-calculator">HYROX Pacing Calculator →</Link>
        </p>

        <FaqSection faqs={HYROX_WOD_FAQS} headingId="hyrox-wod-faq-heading" />
      </main>
    </>
  )
}
