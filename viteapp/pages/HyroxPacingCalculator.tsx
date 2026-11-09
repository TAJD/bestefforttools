import { useCallback, useEffect, useState } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { Button } from '@/components/ui/button'
import { ToolPanel, FIELD_LABEL } from '@/components/ui/tool-panel'
import { Link } from '@/components/Link'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FaqSection } from '@/components/FaqSection'
import { WorkoutShareMenu } from '@/components/WorkoutShareMenu'
import { useWorkoutShare } from '@/lib/useWorkoutShare'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { calculatePacing, formatDuration, type PacingResult } from '@/lib/hyroxPacingCalculator'
import { buildHyroxPacingShareSpec } from '@/lib/hyroxPacingSharePayload'
import { decodePacingSetup, hasPacingSetupParams } from '@/lib/hyroxPacingSetupLink'
import { DIVISIONS, PROVISIONAL_DIVISIONS, type Division } from '@/lib/hyroxPacingData'
import { WorkoutValidationError } from '@/lib/hyroxWorkoutGenerator'
import {
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { HYROX_PACING_FAQS } from './hyroxPacingFaqs'
import { ToolPage } from '../components/ToolPage'

const structuredData = softwareApplicationStructuredData({
  name: 'HYROX Pacing Calculator',
  description:
    'Calculate race-day per-segment split targets for HYROX. Enter your goal time and division to get a full 16-segment pacing plan with pace targets.',
  url: `${config.appUrl}/hyrox-pacing-calculator`,
  category: 'HYROX Training',
})
const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'HYROX Pacing Calculator', url: `${config.appUrl}/hyrox-pacing-calculator` },
])
const faqData = faqStructuredData(HYROX_PACING_FAQS)

const DIVISION_LABELS: Record<Division, string> = {
  open: 'Open',
  pro: 'Pro',
  doubles: 'Doubles',
  adaptive: 'Adaptive',
}

export function HyroxPacingCalculator() {
  const [hours, setHours] = useState<number>(1)
  const [minutes, setMinutes] = useState<number>(30)
  const [division, setDivision] = useState<Division>('open')
  const [biasPercent, setBiasPercent] = useState<number>(0)
  const [result, setResult] = useState<PacingResult | null>(null)
  const [calculatedWith, setCalculatedWith] = useState<{
    goalSeconds: number
    biasPercent: number
    division: Division
  } | null>(null)
  const [error, setError] = useState<string | null>(null)

  const runCalculation = useCallback(
    (goalSeconds: number, div: Division, bias: number) => {
      setError(null)
      try {
        const res = calculatePacing({
          goalSeconds,
          division: div,
          runStationBias: bias / 100,
        })
        setResult(res)
        setCalculatedWith({ goalSeconds, biasPercent: bias, division: div })
      } catch (err) {
        if (err instanceof WorkoutValidationError) {
          setError(err.message)
        } else {
          setError('Unexpected error generating pacing plan.')
        }
        setResult(null)
      }
    },
    [setError, setResult, setCalculatedWith]
  )

  const handleCalculate = useCallback(() => {
    runCalculation(hours * 3600 + minutes * 60, division, biasPercent)
  }, [runCalculation, hours, minutes, division, biasPercent])

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const params = new URLSearchParams(window.location.search)
    if (!hasPacingSetupParams(params)) return
    const decoded = decodePacingSetup(params)
    const decodedHours =
      decoded.goalSeconds != null ? Math.floor(decoded.goalSeconds / 3600) : hours
    const decodedMinutes =
      decoded.goalSeconds != null ? Math.floor((decoded.goalSeconds % 3600) / 60) : minutes
    const decodedDivision = decoded.division ?? division
    const decodedBias = decoded.biasPercent ?? biasPercent
    if (decoded.goalSeconds != null) {
      setHours(decodedHours)
      setMinutes(decodedMinutes)
    }
    if (decoded.division) setDivision(decodedDivision)
    if (decoded.biasPercent != null) setBiasPercent(decodedBias)
    runCalculation(decodedHours * 3600 + decodedMinutes * 60, decodedDivision, decodedBias)
    /* eslint-enable react-hooks/set-state-in-effect */
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const buildShareSpec = useCallback(() => {
    if (!result || !calculatedWith) return null
    return buildHyroxPacingShareSpec({ result, ...calculatedWith })
  }, [result, calculatedWith])

  const share = useWorkoutShare(buildShareSpec)

  const biasLabel =
    biasPercent === 0
      ? 'Balanced'
      : biasPercent > 0
        ? `Run-heavy +${biasPercent}%`
        : `Station-heavy ${biasPercent}%`

  const isProvisionalDivision = PROVISIONAL_DIVISIONS.has(division)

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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbData) }}
      />
      <ToolPage>
        <Breadcrumbs
          items={[{ label: 'HYROX Pacing Calculator', href: '/hyrox-pacing-calculator' }]}
        />
        <PageTitle
          eyebrow="HYROX · Calculator"
          title="HYROX Race-Day Pacing Calculator"
          description="Enter your goal time and division to get split targets for all 8 runs and 8 stations. Splits sum exactly to your goal time."
        />

        <div data-testid="tool" className="space-y-6">
          <ToolPanel title="Plan your race">
            <div className="grid gap-5 sm:grid-cols-2">
              <fieldset>
                <legend className={FIELD_LABEL}>Goal time</legend>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1">
                    <label htmlFor="pace-hours" className="sr-only">
                      Hours
                    </label>
                    <input
                      id="pace-hours"
                      type="number"
                      min={0}
                      max={3}
                      value={hours}
                      onChange={(e) =>
                        setHours(Math.max(0, Math.min(3, Number(e.target.value) || 0)))
                      }
                      className="h-12 w-16 rounded-none border-2 border-ink bg-bone px-2 text-center font-mono text-lg text-fg dark:border-bone dark:bg-ink dark:text-bone"
                      aria-label="Hours"
                    />
                    <span className="text-fg" aria-hidden="true">
                      h
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <label htmlFor="pace-minutes" className="sr-only">
                      Minutes
                    </label>
                    <input
                      id="pace-minutes"
                      type="number"
                      min={0}
                      max={59}
                      value={minutes}
                      onChange={(e) =>
                        setMinutes(Math.max(0, Math.min(59, Number(e.target.value) || 0)))
                      }
                      className="h-12 w-20 rounded-none border-2 border-ink bg-bone px-2 text-center font-mono text-lg text-fg dark:border-bone dark:bg-ink dark:text-bone"
                      aria-label="Minutes"
                    />
                    <span className="text-fg" aria-hidden="true">
                      min
                    </span>
                  </div>
                </div>
                <p className="mt-1 text-xs text-fg-muted">30 min – 3 hours</p>
              </fieldset>

              <div>
                <label htmlFor="pace-division" className={FIELD_LABEL}>
                  Division
                </label>
                <Select value={division} onValueChange={(v) => setDivision(v as Division)}>
                  <SelectTrigger
                    id="pace-division"
                    className="h-12 w-full rounded-none border-2 border-ink text-fg dark:border-bone dark:bg-ink"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {DIVISIONS.map((d) => (
                      <SelectItem key={d} value={d}>
                        {DIVISION_LABELS[d]}
                        {PROVISIONAL_DIVISIONS.has(d) ? ' (provisional)' : ''}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="mt-5">
              <label htmlFor="pace-bias" className={FIELD_LABEL}>
                Run / station bias — <span className="text-fg">{biasLabel}</span>
              </label>
              <input
                id="pace-bias"
                type="range"
                min={-20}
                max={20}
                step={1}
                value={biasPercent}
                onChange={(e) => setBiasPercent(Number(e.target.value))}
                className="h-2 w-full cursor-pointer accent-ink dark:accent-lime"
                aria-label="Run station bias"
                aria-valuetext={biasLabel}
              />
              <div className="mt-1 flex justify-between text-xs text-fg-muted">
                <span>More time in stations</span>
                <span>More time in runs</span>
              </div>
            </div>

            <Button type="button" onClick={handleCalculate} className="mt-5 min-h-[44px] w-full">
              Calculate splits
            </Button>
          </ToolPanel>

          {isProvisionalDivision && (
            <div className="border-l-4 border-warning bg-warning px-4 py-3 text-sm text-warning-text">
              <strong>{DIVISION_LABELS[division]}</strong> splits are provisional estimates pending
              sourced race data. Use as a rough guide only.
            </div>
          )}

          {error && (
            <p role="alert" className="text-sm text-danger-text">
              {error}
            </p>
          )}

          {result && (
            <section aria-label="Pacing split targets">
              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-sm">
                  <caption className="sr-only">Pacing split targets by segment</caption>
                  <thead>
                    <tr className="border-b-2 border-ink dark:border-bone">
                      <th
                        scope="col"
                        className="py-2 pr-4 text-left font-semibold text-fg dark:text-bone"
                      >
                        Segment
                      </th>
                      <th
                        scope="col"
                        className="py-2 pr-4 text-right font-semibold text-fg dark:text-bone"
                      >
                        Split
                      </th>
                      <th
                        scope="col"
                        className="py-2 pr-4 text-right font-semibold text-fg dark:text-bone"
                      >
                        Pace
                      </th>
                      <th
                        scope="col"
                        className="py-2 text-right font-semibold text-fg dark:text-bone"
                      >
                        Race clock
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.segments.map((seg, idx) => {
                      const isRun = seg.kind === 'run'
                      const isRox = seg.kind === 'rox'
                      return (
                        <tr
                          key={idx}
                          className={
                            isRox
                              ? 'border-t-2 border-ink bg-surface-2 dark:border-bone dark:bg-ink-2'
                              : isRun
                                ? 'border-t border-ink/20 bg-bone-2 dark:border-bone/20 dark:bg-ink-2'
                                : 'border-t border-ink/20 dark:border-bone/20'
                          }
                        >
                          <td className="py-2 pr-4 text-left text-fg dark:text-bone">
                            {seg.label}
                          </td>
                          <td className="py-2 pr-4 text-right font-mono text-fg dark:text-bone">
                            {formatDuration(seg.seconds)}
                          </td>
                          <td className="py-2 pr-4 text-right font-mono text-fg-muted dark:text-fg-muted">
                            {seg.pacePerKm ? (
                              <>
                                {seg.pacePerKm}
                                <span className="ml-1 text-xs">/km</span>
                              </>
                            ) : seg.pacePer500m ? (
                              <>
                                {seg.pacePer500m}
                                <span className="ml-1 text-xs">/500m</span>
                              </>
                            ) : (
                              <span className="text-fg-muted">—</span>
                            )}
                          </td>
                          <td className="py-2 text-right font-mono text-fg dark:text-bone">
                            {formatDuration(seg.cumulativeSeconds)}
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>

              <div className="mt-4">
                <WorkoutShareMenu controller={share} variant="solid" />
              </div>

              <p className="mt-2 text-xs text-fg-muted">
                Share link encodes your goal, division, and bias — recipients see the same splits.
              </p>
            </section>
          )}
        </div>

        <section>
          <p>
            Iron Volume&apos;s HYROX pacing calculator turns a goal finish time into a full
            16-segment race plan — eight runs and eight stations — with per-segment splits that sum
            exactly to your target. Enter your goal time, select your division (Open, Pro, Doubles,
            or Adaptive), and hit Calculate. You get a table of splits and kilometre paces for every
            run leg, plus station time targets calibrated to historical results data for your
            division.
          </p>
          <p>
            The Run / Station bias slider lets you redistribute time between run segments and work
            stations without changing your total goal. Slide negative to allocate more time inside
            the stations — useful if your running is strong but you fade on the ski erg or sled
            push. Slide positive if you need a conservative station budget and plan to make up time
            on the 1 km runs. Either way, the splits always sum to your goal.
          </p>
          <p>
            Share your pacing plan via the share link — it encodes your goal time, division, and
            bias setting so training partners and coaches see the same numbers. See{' '}
            <Link href="/blog/how-to-pace-a-hyrox-race">How to Pace a HYROX Race</Link> for the
            strategy behind the numbers, or the{' '}
            <Link href="/hyrox-workout-generator">HYROX Workout Generator</Link> to build
            transition-specific sessions around your goal splits.
          </p>
        </section>

        <p className="text-xs text-fg-muted">
          Pacing benchmarks based on aggregated HYROX results data — treat as targets, not
          guarantees.
        </p>

        <FaqSection faqs={HYROX_PACING_FAQS} headingId="pacing-faq-heading" />

        <nav aria-labelledby="pacing-related-heading">
          <h2 id="pacing-related-heading">Related tools</h2>
          <ul>
            <li>
              <Link href="/hyrox-workout-generator">HYROX Workout Generator</Link>
            </li>
            <li>
              <Link href="/athx-benchmark-calculator">ATHX Benchmark Calculator</Link>
            </li>
          </ul>
        </nav>
      </ToolPage>
    </>
  )
}
