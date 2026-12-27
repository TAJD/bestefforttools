import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Link } from '@/components/Link'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { PageTitle } from '@/components/ui/page-title'
import { Button } from '@/components/ui/button'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { KettlebellComplexResult } from '@/components/KettlebellComplexResult'
import { MarkDone } from '@/components/MarkDone'
import { dailyKettlebellActivity } from '@/lib/dailyActivity'
import { getDailyKettlebellSnapshot, listDailyKettlebellDates } from '@/lib/dailyKettlebellStore'
import { encodeComplexSetup, isStaleLink } from '@/lib/kettlebellComplex/shareLink'
import { articleStructuredData, breadcrumbStructuredData } from '@/lib/structuredData'
import config from '@/config'

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})

function dateLabel(dateKey: string): string {
  return DATE_FORMAT.format(new Date(`${dateKey}T00:00:00Z`))
}

export function DailyKettlebellWod({ params }: { params: Record<string, string> }) {
  const date = params.date
  const snapshot = getDailyKettlebellSnapshot(date)

  if (!snapshot) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <h1>Not found</h1>
      </div>
    )
  }

  const label = dateLabel(date)
  const pageUrl = `${config.appUrl}/kettlebell-wod/${date}`
  const bells = snapshot.setup.bells === 'double' ? 'two bells' : 'one bell'
  const movementNames = snapshot.complex.steps.map((step) => step.displayName).join(', ')

  const dates = listDailyKettlebellDates()
  const idx = dates.indexOf(date)
  const nextDate = idx > 0 ? dates[idx - 1] : null
  const prevDate = idx >= 0 && idx < dates.length - 1 ? dates[idx + 1] : null

  const intro = `${label}: ${snapshot.complex.name}, a ${snapshot.complex.steps.length}-movement kettlebell complex with ${bells} — ${movementNames}.`

  const articleData = articleStructuredData({
    headline: `Kettlebell complex for ${label}`,
    description: intro,
    url: pageUrl,
    datePublished: `${date}T00:05:00Z`,
    dateModified: snapshot.generatedAt,
  })
  const breadcrumbData = breadcrumbStructuredData([
    { name: 'Home', url: config.appUrl },
    { name: 'Kettlebell Complex of the Day', url: `${config.appUrl}/kettlebell-wod` },
    { name: label, url: pageUrl },
  ])

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleData) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        <Breadcrumbs
          items={[
            { label: 'Kettlebell Complex of the Day', href: '/kettlebell-wod' },
            { label, href: `/kettlebell-wod/${date}` },
          ]}
        />

        <PageTitle
          eyebrow="Kettlebell · Daily"
          title={`Kettlebell complex for ${label}`}
          description={intro}
        />

        <nav
          aria-label="Complex archive"
          className="flex items-center justify-between text-sm text-fg"
        >
          {prevDate ? (
            <Link
              href={`/kettlebell-wod/${prevDate}`}
              aria-label={`Previous complex: ${dateLabel(prevDate)}`}
              className="flex min-h-[44px] items-center gap-1 hover:underline"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              {dateLabel(prevDate)}
            </Link>
          ) : (
            <span />
          )}
          {nextDate ? (
            <Link
              href={`/kettlebell-wod/${nextDate}`}
              aria-label={`Next complex: ${dateLabel(nextDate)}`}
              className="flex min-h-[44px] items-center gap-1 hover:underline"
            >
              {dateLabel(nextDate)}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </nav>

        <div className="rounded-none border-2 border-ink bg-surface-2 p-5 dark:border-bone dark:bg-ink-2">
          <p className="mb-1 font-display text-3xl tracking-wide text-fg">
            {snapshot.complex.name}
          </p>
          <KettlebellComplexResult
            complex={snapshot.complex}
            bells={snapshot.setup.bells}
            headingLevel={2}
          />
        </div>

        <FeedbackWidget generatorId="kettlebell-wod-dated" label="Rate this complex" />

        <div className="flex flex-wrap gap-3">
          <MarkDone
            activity={dailyKettlebellActivity(date, true, snapshot.complex.name)}
            minutes={0}
          />
          {!isStaleLink(snapshot.setup) && (
            <Button asChild>
              <Link
                href={`/kettlebell-complex-generator?${encodeComplexSetup(snapshot.setup)}`}
                className="no-underline"
              >
                Open in the generator
              </Link>
            </Button>
          )}
          <Button asChild variant="outline">
            <Link href="/kettlebell-wod" className="no-underline">
              Today&apos;s complex
            </Link>
          </Button>
        </div>
      </div>
    </>
  )
}
