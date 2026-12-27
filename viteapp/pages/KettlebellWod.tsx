import { PageTitle } from '@/components/ui/page-title'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/Link'
import { LINK_LIST } from '@/components/ui/tool-panel'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FaqSection } from '@/components/FaqSection'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { KettlebellComplexResult } from '@/components/KettlebellComplexResult'
import { MarkDone } from '@/components/MarkDone'
import { dailyKettlebellActivity } from '@/lib/dailyActivity'
import { listDailyKettlebellDates } from '@/lib/dailyKettlebellStore'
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
        <PageTitle
          eyebrow="Kettlebell · Daily"
          title="Kettlebell Complex of the Day"
          description="One shared complex a day, the same for everyone. Pick a bell you can manage for the hardest movement and go."
        />

        {daily ? (
          <div
            data-testid="tool"
            className="border-2 border-ink bg-surface-2 p-5 dark:border-bone dark:bg-ink-2"
          >
            <h2 className="mb-1 font-display text-3xl tracking-wide text-fg">
              {daily.complex.name}
            </h2>
            <p className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
              {daily.complex.steps.length} movements ·{' '}
              {daily.setup.bells === 'double' ? 'two bells' : 'one bell'} · bell never touches down
            </p>
            <KettlebellComplexResult complex={daily.complex} bells={daily.setup.bells} />
            <div className="mt-5 flex flex-wrap gap-3">
              <MarkDone
                activity={dailyKettlebellActivity(daily.dateKey, hasDatedPage, daily.complex.name)}
                minutes={0}
              />
              {!isStaleLink(daily.setup) && (
                <Button asChild>
                  <Link
                    href={`/kettlebell-complex-generator?${encodeComplexSetup(daily.setup)}`}
                    className="no-underline"
                  >
                    Open in the generator
                  </Link>
                </Button>
              )}
              {hasDatedPage && (
                <Button asChild variant="outline">
                  <Link href={`/kettlebell-wod/${daily.dateKey}`} className="no-underline">
                    Open &amp; share
                  </Link>
                </Button>
              )}
            </div>
            <FeedbackWidget
              key={daily.dateKey}
              generatorId="kettlebell-wod"
              label="Rate today's complex"
              className="mt-5"
            />
          </div>
        ) : (
          <p>No complex available for today.</p>
        )}

        {previousDates.length > 0 && (
          <nav aria-labelledby="kettlebell-previous-heading" className={LINK_LIST}>
            <h2 id="kettlebell-previous-heading">Previous complexes</h2>
            <ul className="!ml-0 flex !list-none flex-wrap gap-2">
              {previousDates.map((dateKey) => (
                <li key={dateKey}>
                  <Link
                    href={`/kettlebell-wod/${dateKey}`}
                    className="inline-flex min-h-[44px] items-center border-2 border-ink px-3 font-mono text-[11px] font-bold uppercase tracking-widest !no-underline hover:bg-ink hover:text-bone dark:border-bone dark:hover:bg-lime dark:hover:text-ink"
                  >
                    {DATE_FORMAT.format(new Date(`${dateKey}T00:00:00Z`))}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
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
