import { PageTitle } from '@/components/ui/page-title'
import { Link } from '@/components/Link'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FaqSection } from '@/components/FaqSection'
import { KettlebellComplexResult } from '@/components/KettlebellComplexResult'
import { listDailyKettlebellDates } from '@/lib/dailyKettlebellSnapshots'
import { encodeComplexSetup, isStaleLink } from '@/lib/kettlebellComplex/shareLink'
import { useCurrentDailyKettlebell } from '@/lib/useCurrentDailyKettlebell'
import {
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { KETTLEBELL_WOD_FAQS } from './kettlebellWodFaqs'
import { ToolPage } from '../components/ToolPage'

const structuredData = softwareApplicationStructuredData({
  name: 'Kettlebell Complex of the Day',
  description:
    'A free daily kettlebell complex — the same chain of movements for everyone, refreshed every day at midnight UTC.',
  url: `${config.appUrl}/kettlebell-wod`,
  category: 'Kettlebell Training',
})
const faqData = faqStructuredData(KETTLEBELL_WOD_FAQS)
const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'Kettlebell Complex of the Day', url: `${config.appUrl}/kettlebell-wod` },
])

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

export function KettlebellWod() {
  const { daily, hasDatedPage } = useCurrentDailyKettlebell()
  const previousDates = listDailyKettlebellDates()
    .filter((dateKey) => dateKey !== daily?.dateKey)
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
      <ToolPage>
        <Breadcrumbs
          items={[{ label: 'Kettlebell Complex of the Day', href: '/kettlebell-wod' }]}
        />
        <PageTitle title="Kettlebell Complex of the Day" />

        {daily ? (
          <section>
            <h2>{daily.complex.name}</h2>
            <p>
              {daily.complex.steps.length} movements ·{' '}
              {daily.setup.bells === 'double' ? 'two bells' : 'one bell'} · bell never touches down
            </p>
            <KettlebellComplexResult complex={daily.complex} />
            <p>
              {hasDatedPage && (
                <Link href={`/kettlebell-wod/${daily.dateKey}`}>Open &amp; share</Link>
              )}
              {hasDatedPage && !isStaleLink(daily.setup) && ' · '}
              {!isStaleLink(daily.setup) && (
                <Link href={`/kettlebell-complex-generator?${encodeComplexSetup(daily.setup)}`}>
                  Open in the generator
                </Link>
              )}
            </p>
          </section>
        ) : (
          <p>No complex available for today.</p>
        )}

        {previousDates.length > 0 && (
          <section>
            <h2>Previous complexes</h2>
            <ul>
              {previousDates.map((dateKey) => (
                <li key={dateKey}>
                  <Link href={`/kettlebell-wod/${dateKey}`}>
                    {DATE_FORMAT.format(new Date(`${dateKey}T00:00:00Z`))}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section>
          <p>
            A kettlebell complex is a chain of movements done back to back without setting the bell
            down, so every movement starts where the last one finished. This page publishes one
            shared complex every day: the bell count, number of movements, rep scheme and opening
            reps all come from the calendar date, so it works as a no-thinking session you can
            compare with a training partner.
          </p>
          <p>
            Pick a bell you can handle for the hardest movement in the chain, because the weakest
            link caps the weight for the whole complex. Do a round on each side with one bell, or
            both sides at once with two, and rest fully between rounds. Want to choose your own
            length or leave out overhead work? Use the{' '}
            <Link href="/kettlebell-complex-generator">Kettlebell Complex Generator</Link>.
          </p>
        </section>

        <p>
          <Link href="/kettlebell-complex-generator">Build a custom complex →</Link>
        </p>

        <FaqSection faqs={KETTLEBELL_WOD_FAQS} headingId="kettlebell-wod-faq-heading" />
      </ToolPage>
    </>
  )
}
