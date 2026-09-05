import Link from '@/components/Link'
import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { ChevronLeft, ChevronRight } from 'lucide-react'

import { Breadcrumbs } from '@/components/Breadcrumbs'
import { PageTitle } from '@/components/ui/page-title'
import { FaqSection } from '@/components/FaqSection'
import { WodOutput } from '@/components/hyrox/WodOutput'
import { DatedWodShare } from '@/components/hyrox/DatedWodShare'
import { getDailyWodByDate, listDailyWodDates } from '@/lib/dailyWodArchive'
import { todayDateKey } from '@/lib/dailyHyroxWod'
import { enrichDailyWod } from '@/lib/dailyWodEnrichment'
import { FORMAT_LABELS } from '@/lib/dailyWodEnrichmentContent'
import { buildDatedWodIntro } from '@/lib/dailyWodArchivePageCopy'
import { buildHyroxWodShareSpec } from '@/lib/hyroxWodSharePayload'
import { formatDuration } from '@/lib/hyroxPacingCalculator'
import { hyroxWodFeedAlternates } from '@/lib/seoConfigs'
import {
  articleStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'

export const dynamicParams = true

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
})
const SHORT_DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

export function generateStaticParams() {
  return listDailyWodDates().map((date) => ({ date }))
}

function dateLabel(dateKey: string): string {
  return DATE_FORMAT.format(new Date(`${dateKey}T00:00:00Z`))
}

function allDatesDescending(): string[] {
  const dates = new Set(listDailyWodDates())
  dates.add(todayDateKey())
  return [...dates].sort((a, b) => (a < b ? 1 : a > b ? -1 : 0))
}

function loadPage(date: string) {
  if (!DATE_RE.test(date)) return null
  const snapshot = getDailyWodByDate(date)
  if (!snapshot) return null
  const enrichment = enrichDailyWod(snapshot.workout, snapshot.setup, dateLabel(date))
  return { snapshot, enrichment }
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ date: string }>
}): Promise<Metadata> {
  const { date } = await params
  const loaded = loadPage(date)
  if (!loaded) return {}
  const { snapshot, enrichment } = loaded

  const card = buildHyroxWodShareSpec({
    workout: snapshot.workout,
    format: snapshot.setup.format,
    exerciseIds: snapshot.setup.exerciseIds,
    durationMinutes: snapshot.setup.durationMinutes!,
    intervalSeconds: snapshot.setup.intervalSeconds!,
    workSeconds: snapshot.setup.workSeconds!,
    restSeconds: snapshot.setup.restSeconds!,
    totalRounds: snapshot.setup.totalRounds!,
    seed: snapshot.seed,
  }).card

  const stationNames = enrichment.splitTargets.map((t) => t.station)
  const title =
    `HYROX WOD ${SHORT_DATE_FORMAT.format(new Date(`${date}T00:00:00Z`))}: ` +
    `${FORMAT_LABELS[snapshot.setup.format]} · ${stationNames.join(', ')}`
  const description = `${card.eyebrow}. ${enrichment.scalingNotes[0]?.note ?? ''}`
    .trim()
    .slice(0, 160)

  return {
    title,
    description,
    alternates: {
      canonical: `${config.appUrl}/hyrox-wod/${date}`,
      types: { 'application/rss+xml': hyroxWodFeedAlternates },
    },
  }
}

export default async function DatedHyroxWodPage({ params }: { params: Promise<{ date: string }> }) {
  const { date } = await params
  const loaded = loadPage(date)
  if (!loaded) notFound()
  const { snapshot, enrichment } = loaded

  const dates = allDatesDescending()
  const idx = dates.indexOf(date)
  const nextDate = idx > 0 ? dates[idx - 1] : null
  const prevDate = idx >= 0 && idx < dates.length - 1 ? dates[idx + 1] : null

  const label = dateLabel(date)
  const stationNames = enrichment.splitTargets.map((t) => t.station)
  const pageUrl = `${config.appUrl}/hyrox-wod/${date}`

  const intro = buildDatedWodIntro({
    dateLabel: label,
    format: snapshot.setup.format,
    estimatedMinutes: enrichment.estimatedMinutes,
    stationNames,
  })

  const articleData = articleStructuredData({
    headline: `HYROX WOD for ${label}`,
    description: intro,
    url: pageUrl,
    datePublished: `${date}T00:05:00Z`,
    dateModified: snapshot.generatedAt,
  })
  const faqData = faqStructuredData(enrichment.faqs)
  const breadcrumbData = breadcrumbStructuredData([
    { name: 'Home', url: config.appUrl },
    { name: 'HYROX Workout of the Day', url: `${config.appUrl}/hyrox-wod` },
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqData) }}
      />
      <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
        <Breadcrumbs
          items={[
            { label: 'HYROX Workout of the Day', href: '/hyrox-wod' },
            { label, href: `/hyrox-wod/${date}` },
          ]}
        />

        <PageTitle
          title={`HYROX WOD for ${label}`}
          eyebrow={FORMAT_LABELS[snapshot.setup.format]}
        />

        <nav aria-label="WOD archive" className="flex items-center justify-between text-sm text-fg">
          {prevDate ? (
            <Link
              href={`/hyrox-wod/${prevDate}`}
              aria-label={`Previous WOD: ${dateLabel(prevDate)}`}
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
              href={`/hyrox-wod/${nextDate}`}
              aria-label={`Next WOD: ${dateLabel(nextDate)}`}
              className="flex min-h-[44px] items-center gap-1 hover:underline"
            >
              {dateLabel(nextDate)}
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          ) : (
            <span />
          )}
        </nav>

        <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
          <p className="text-sm leading-relaxed text-fg">{intro}</p>
        </div>

        <div className="rounded-none border-2 border-ink bg-surface-2 p-5 dark:border-bone dark:bg-ink-2">
          <WodOutput workout={snapshot.workout} />
        </div>

        <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
          <h2 className="mb-3 text-lg font-semibold text-fg">
            Split targets · est. {enrichment.estimatedMinutes} min
          </h2>
          <p className="mb-3 text-sm text-fg-muted">{enrichment.formatCue}</p>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-sm">
              <thead>
                <tr className="border-b border-ink dark:border-bone">
                  <th className="py-2 pr-4 font-medium text-fg">Station</th>
                  <th className="py-2 pr-4 font-medium text-fg">Prescribed</th>
                  <th className="py-2 pr-4 font-medium text-fg">Target split</th>
                </tr>
              </thead>
              <tbody>
                {enrichment.splitTargets.map((t) => (
                  <tr key={t.station} className="border-b border-ink/20 dark:border-bone/20">
                    <td className="py-2 pr-4 text-fg">{t.station}</td>
                    <td className="py-2 pr-4 text-fg">
                      {t.amount}
                      {t.unit === 'distance' ? 'm' : ' reps'}
                    </td>
                    <td className="py-2 pr-4 text-lime">{formatDuration(t.targetSeconds)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
          <h2 className="mb-3 text-lg font-semibold text-fg">Scaling notes</h2>
          <ul className="space-y-2 text-sm text-fg">
            {enrichment.scalingNotes.map((s) => (
              <li key={s.station}>
                <span className="font-medium">{s.station}:</span> {s.note}
              </li>
            ))}
          </ul>
        </div>

        <DatedWodShare workout={snapshot.workout} setup={snapshot.setup} seed={snapshot.seed} />

        <FaqSection faqs={enrichment.faqs} headingId="dated-wod-faq-heading" />
      </div>
    </>
  )
}
