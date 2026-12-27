import { useSyncExternalStore } from 'react'
import { Flame } from 'lucide-react'

import { PageTitle } from '@/components/ui/page-title'
import { Button } from '@/components/ui/button'
import { Link } from '@/components/Link'
import { LINK_LIST } from '@/components/ui/tool-panel'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FaqSection } from '@/components/FaqSection'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { WodOutput, wodRunnerSteps } from '@/components/hyrox/WodOutput'
import { GuidedWorkout } from '@/components/hyrox/GuidedWorkout'
import { MarkDone } from '@/components/MarkDone'
import { dailyHyroxActivity } from '@/lib/dailyActivity'
import { enrichDailyWod } from '@/lib/dailyWodEnrichment'
import { listDailyWodDates } from '@/lib/dailyWodStore'
import { useCurrentDailyWod } from '@/lib/useCurrentDailyWod'
import { buildHyroxWodShareSpec } from '@/lib/hyroxWodSharePayload'
import { getCurrentStreak, subscribeHistoryAndDay } from '@/lib/workoutHistory'
import {
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { HYROX_WOD_FAQS } from './hyroxWodFaqs'
import { ToolPage } from '../components/ToolPage'
import { AlsoToday } from '../components/AlsoToday'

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

function Streak() {
  const streak = useSyncExternalStore(
    subscribeHistoryAndDay,
    () => getCurrentStreak(),
    () => 0
  )
  return (
    <p className="mt-3 flex min-h-6 items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-fg">
      {streak > 0 && (
        <>
          <Flame className="h-4 w-4" aria-hidden="true" />
          {streak}-day streak
        </>
      )}
    </p>
  )
}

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
      <ToolPage>
        <Breadcrumbs items={[{ label: 'HYROX Workout of the Day', href: '/hyrox-wod' }]} />
        <PageTitle
          eyebrow="HYROX · Daily"
          title="HYROX Workout of the Day"
          description="One shared HYROX session a day, the same for everyone. The format rotates through AMRAP, EMOM, 21-15-9 and intervals."
        />

        {daily ? (
          <div
            data-testid="tool"
            className="border-2 border-ink bg-surface-2 p-5 dark:border-bone dark:bg-ink-2"
          >
            <h2 className="mb-3 font-display text-3xl tracking-wide text-fg">{badge}</h2>
            <WodOutput workout={daily.workout} />
            <div className="mt-5">
              <GuidedWorkout
                steps={wodRunnerSteps(daily.workout)}
                resetKey={daily.dateKey}
                activity={dailyHyroxActivity(daily.dateKey, hasDatedPage, badge!)}
                difficulty={{ generatorId: 'hyrox-wod', seed: daily.seed }}
                savedMessage="Saved to your history."
              />
            </div>
            <div className="mt-3 flex flex-wrap gap-3">
              <MarkDone
                activity={dailyHyroxActivity(daily.dateKey, hasDatedPage, badge!)}
                minutes={enrichDailyWod(daily.workout, daily.setup, daily.dateKey).estimatedMinutes}
              />
              {hasDatedPage && (
                <Button asChild variant="outline">
                  <Link href={`/hyrox-wod/${daily.dateKey}`} className="no-underline">
                    Open &amp; share
                  </Link>
                </Button>
              )}
            </div>
            <Streak />
            <FeedbackWidget
              key={daily.dateKey}
              generatorId="hyrox-wod"
              label="Rate today's WOD"
              className="mt-5"
            />
          </div>
        ) : (
          <p>No WOD available for today.</p>
        )}

        <AlsoToday />

        {previousDates.length > 0 && (
          <nav aria-labelledby="hyrox-previous-heading" className={LINK_LIST}>
            <h2 id="hyrox-previous-heading">Previous WODs</h2>
            <ul className="!ml-0 flex !list-none flex-wrap gap-2">
              {previousDates.map((dateKey) => (
                <li key={dateKey}>
                  <Link
                    href={`/hyrox-wod/${dateKey}`}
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
      </ToolPage>
    </>
  )
}
