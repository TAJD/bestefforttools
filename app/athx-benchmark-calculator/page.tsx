import { Suspense } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { AthxQuickStart } from './AthxQuickStart'
import { AthxCalculator } from './AthxCalculator'
import { ATHX_FAQS } from './faqs'

function CalculatorSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-4">
      <div className="h-12 w-56 animate-pulse bg-surface-2 dark:bg-ink-2" />
      <div className="h-32 w-full animate-pulse bg-surface-2 dark:bg-ink-2" />
      <div className="h-32 w-full animate-pulse bg-surface-2 dark:bg-ink-2" />
      <div className="h-11 w-64 animate-pulse bg-surface-2 dark:bg-ink-2" />
    </div>
  )
}

export default function AthxBenchmarkCalculatorPage() {
  return (
    <div className="mx-auto max-w-[95%] space-y-8 py-8 sm:max-w-3xl">
      <PageTitle title="ATHX Benchmark Calculator" />

      <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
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

      <AthxQuickStart />

      <Suspense fallback={<CalculatorSkeleton />}>
        <AthxCalculator />
      </Suspense>

      <section aria-labelledby="how-we-calculate-heading" className="space-y-3">
        <h2 id="how-we-calculate-heading" className="text-xl font-semibold text-fg dark:text-bone">
          How we calculate this
        </h2>
        <div className="space-y-2 text-sm text-fg">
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

      <section aria-labelledby="faq-heading" className="space-y-3">
        <h2 id="faq-heading" className="text-xl font-semibold text-fg dark:text-bone">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2">
          {ATHX_FAQS.map((faq) => (
            <details key={faq.question} className="rounded-none border border-ink dark:border-bone">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
                {faq.question}
              </summary>
              <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}
