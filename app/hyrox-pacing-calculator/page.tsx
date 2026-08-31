import { Suspense } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { PacingCalculator } from './PacingCalculator'
import { PACING_FAQS } from './faqs'

function CalculatorSkeleton() {
  return (
    <div aria-hidden="true" className="space-y-4">
      <div className="h-12 w-40 animate-pulse bg-surface-2 dark:bg-ink-2" />
      <div className="h-12 w-48 animate-pulse bg-surface-2 dark:bg-ink-2" />
      <div className="h-8 w-64 animate-pulse bg-surface-2 dark:bg-ink-2" />
      <div className="h-11 w-40 animate-pulse bg-surface-2 dark:bg-ink-2" />
    </div>
  )
}

export default function HyroxPacingCalculatorPage() {
  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
      <PageTitle title="HYROX Race-Day Pacing Calculator" />

      <p className="text-sm text-fg-muted">
        Enter your goal time and division to generate per-segment split targets for all 8 runs and 8
        stations. Splits sum exactly to your goal time.
      </p>

      <Suspense fallback={<CalculatorSkeleton />}>
        <PacingCalculator />
      </Suspense>

      <div className="rounded-none border border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2/50">
        <p className="text-sm leading-relaxed text-fg">
          Iron Volume&apos;s HYROX pacing calculator turns a goal finish time into a full 16-segment
          race plan — eight runs and eight stations — with per-segment splits that sum exactly to
          your target. Enter your goal time, select your division (Open, Pro, Doubles, or Adaptive),
          and hit Calculate. You get a table of splits and kilometre paces for every run leg, plus
          station time targets calibrated to historical results data for your division.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-fg">
          The Run / Station bias slider lets you redistribute time between run segments and work
          stations without changing your total goal. Slide negative to allocate more time inside the
          stations — useful if your running is strong but you fade on the ski erg or sled push.
          Slide positive if you need a conservative station budget and plan to make up time on the 1
          km runs. Either way, the splits always sum to your goal.
        </p>
        <p className="mt-3 text-sm leading-relaxed text-fg">
          Share your pacing plan via the share link — it encodes your goal time, division, and bias
          setting so training partners and coaches see the same numbers. Use it to build race-week
          confidence, brief your support crew, or compare planned splits against your actual race
          download.
        </p>
      </div>

      <p className="text-xs text-fg-muted">
        Pacing benchmarks based on aggregated HYROX results data — treat as targets, not guarantees.
      </p>

      <section aria-labelledby="pacing-faq-heading" className="space-y-3">
        <h2 id="pacing-faq-heading" className="text-xl font-semibold text-fg dark:text-bone">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2">
          {PACING_FAQS.map((faq) => (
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
