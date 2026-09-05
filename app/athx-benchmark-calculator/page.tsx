import { Suspense } from 'react'
import Link from '@/components/Link'
import { PageTitle } from '@/components/ui/page-title'
import { Breadcrumbs } from '@/components/Breadcrumbs'
import { FaqSection } from '@/components/FaqSection'
import { Skeleton } from '@/components/ui/skeleton'
import { AthxQuickStart } from './AthxQuickStart'
import { AthxCalculator } from './AthxCalculator'
import { ATHX_FAQS } from './faqs'

function CalculatorSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-4">
      <Skeleton className="h-12 w-56 rounded-none bg-surface-2 dark:bg-ink-2" />
      <Skeleton className="h-32 w-full rounded-none bg-surface-2 dark:bg-ink-2" />
      <Skeleton className="h-32 w-full rounded-none bg-surface-2 dark:bg-ink-2" />
      <Skeleton className="h-11 w-64 rounded-none bg-surface-2 dark:bg-ink-2" />
    </div>
  )
}

export default function AthxBenchmarkCalculatorPage() {
  return (
    <div className="mx-auto max-w-[95%] space-y-8 py-8 sm:max-w-3xl">
      <Breadcrumbs
        items={[{ label: 'ATHX Benchmark Calculator', href: '/athx-benchmark-calculator' }]}
      />

      <PageTitle title="ATHX Benchmark Calculator" />

      <AthxQuickStart />

      <div data-testid="tool">
        <Suspense fallback={<CalculatorSkeleton />}>
          <AthxCalculator />
        </Suspense>
      </div>

      <div
        data-testid="seo-copy"
        className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50"
      >
        <p className="text-sm leading-relaxed text-fg">
          Enter your strength, endurance, and MetCon X numbers to see your estimated ATHX zone
          scores. Scores update as you type — no submit button. Share the result link to compare
          with training partners or revisit your numbers later.
        </p>
        <p className="mt-2 text-sm leading-relaxed text-fg">
          This tool reconstructs the ATHX scoring format from public sources. Several details are
          unverified; confidence is flagged per zone. See <em>How we calculate this</em> below for
          the full transparency ledger.
        </p>
      </div>

      <section aria-labelledby="how-we-calculate-heading" className="space-y-3">
        <h2 id="how-we-calculate-heading" className="text-xl font-semibold text-fg dark:text-bone">
          How we calculate this
        </h2>
        <div className="space-y-2 text-sm text-fg">
          <p>
            New to the format? See{' '}
            <Link href="/blog/what-is-athx" className="underline hover:text-fg dark:text-bone">
              What is ATHX?
            </Link>{' '}
            for a full rundown of the three zones before diving into the ledger below.
          </p>
          <p>
            <strong>Strength total</strong> — Confirmed: score = sum of heaviest bar per lift (press
            1RM + squat 3RM load + deadlift 5RM load). <em>Not</em> tonnage. Source: official 2026
            workouts page + FindYourEdge disambiguation.
          </p>
          <p>
            <strong>Epley inverse formula</strong> — Used to estimate your 3RM / 5RM from a 1RM
            entry: load = 1RM ÷ (1 + n/30). This is an estimate; direct entry is more accurate.
          </p>
          <p>
            <strong>Endurance distance</strong> — Confirmed: individuals start on the run; switch
            every 750 m (individual) or 1,000 m (pro). A 6-second modality transition is assumed but
            unpublished.
          </p>
          <p>
            <strong>MetCon X time</strong> — Ski-erg cal targets (M 45 / F 30) confirmed. Station
            order and the closing ski erg are in the official workouts page but the lunge / burpee
            reps and the closing ski for the individual division are not independently verified.
            Rates are labeled estimates; direct split entry is more accurate.
          </p>
          <p>
            <strong>Scoring mode</strong> — Rank-sum (lower points = better) is strongly
            corroborated by leaderboard arithmetic but has not been stated verbatim on any official
            page.
          </p>
          <p>
            <strong>Tiebreak</strong> — Officially unpublished. Not displayed.
          </p>
        </div>
      </section>

      <FaqSection faqs={ATHX_FAQS} headingId="faq-heading" />

      <nav aria-labelledby="athx-related-heading" className="space-y-2">
        <h2 id="athx-related-heading" className="text-sm font-medium text-fg dark:text-bone">
          Related tools
        </h2>
        <ul className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
          <li>
            <Link
              href="/hyrox-pacing-calculator"
              className="underline hover:text-fg dark:text-bone"
            >
              HYROX Pacing Calculator
            </Link>
          </li>
          <li>
            <Link
              href="/hyrox-workout-generator"
              className="underline hover:text-fg dark:text-bone"
            >
              HYROX Workout Generator
            </Link>
          </li>
        </ul>
      </nav>
    </div>
  )
}
