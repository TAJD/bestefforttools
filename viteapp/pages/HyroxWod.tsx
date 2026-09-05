import { PageTitle } from '@/components/ui/page-title'
import { Link } from '@/components/Link'
import { FaqSection } from '@/components/FaqSection'
import { WodOutput } from '@/components/hyrox/WodOutput'
import { getDailyWodByDate, listDailyWodDates } from '@/lib/dailyWodArchive'
import { todayDateKey } from '@/lib/dailyHyroxWod'
import { softwareApplicationStructuredData, faqStructuredData } from '@/lib/structuredData'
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

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

export function HyroxWod() {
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
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <main>
        <nav>
          <Link href="/">Home</Link>
        </nav>
        <PageTitle title="HYROX Workout of the Day" />

        {daily ? (
          <section>
            <h2>
              {daily.dateKey} — {daily.setup.format.toUpperCase()}
            </h2>
            <WodOutput workout={daily.workout} />
            <p>
              <Link href={`/hyrox-wod/${daily.dateKey}`}>Open &amp; share</Link>
            </p>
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
            Want to build your own instead of taking today&apos;s? Use the{' '}
            <Link href="/hyrox-workout-generator">HYROX Workout Generator</Link>.
          </p>
        </section>

        <FaqSection faqs={HYROX_WOD_FAQS} headingId="hyrox-wod-faq-heading" />
      </main>
    </>
  )
}
