import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { PageTitle } from '@/components/ui/page-title'
import { ToolPanel, LINK_LIST } from '@/components/ui/tool-panel'
import { MoreOptions } from '@/components/ui/more-options'
import { Link } from '@/components/Link'
import { Breadcrumbs } from '../components/Breadcrumbs'
import { FaqSection } from '@/components/FaqSection'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import {
  strengthTotal,
  enduranceDistance,
  metconTime,
  metconTimeFromSplits,
} from '@/lib/athx/scoring'
import type { StrengthBreakdown, MetconResult } from '@/lib/athx/scoring'
import {
  encodeAthxState,
  decodeAthxState,
  hasAthxStateParams,
  DEFAULT_INPUTS,
} from '@/lib/athx/urlState'
import type { AthleteInputs } from '@/lib/athx/types'
import { DivisionToggle } from './athx/DivisionToggle'
import { StrengthInputs } from './athx/StrengthInputs'
import { EnduranceInputs } from './athx/EnduranceInputs'
import { MetconInputs } from './athx/MetconInputs'
import { ResultPanel } from './athx/ResultPanel'
import { WorkoutShareMenu } from '@/components/WorkoutShareMenu'
import { useWorkoutShare } from '@/lib/useWorkoutShare'
import { buildAthxShareSpec } from '@/lib/athxSharePayload'
import {
  softwareApplicationStructuredData,
  breadcrumbStructuredData,
  faqStructuredData,
} from '@/lib/structuredData'
import config from '@/config'
import { ATHX_FAQS } from './athxFaqs'
import { AthxQuickStart } from './AthxQuickStart'
import { ToolPage } from '../components/ToolPage'

const structuredData = softwareApplicationStructuredData({
  name: 'ATHX Benchmark Calculator',
  description:
    'Calculate your ATHX zone scores: strength total (strict press, back squat, deadlift), endurance distance (run/row), and MetCon X time. Free on Iron Volume.',
  url: `${config.appUrl}/athx-benchmark-calculator`,
  category: 'ATHX Training',
})
const breadcrumbData = breadcrumbStructuredData([
  { name: 'Home', url: config.appUrl },
  { name: 'ATHX Benchmark Calculator', url: `${config.appUrl}/athx-benchmark-calculator` },
])
const faqData = faqStructuredData(ATHX_FAQS)

interface ComputedScores {
  strength: StrengthBreakdown | null
  enduranceMetres: number | null
  metcon: MetconResult | null
}

interface TouchedZones {
  endurance: boolean
  metcon: boolean
}

const UNTOUCHED: TouchedZones = { endurance: false, metcon: false }

function touchedFromShared(inputs: AthleteInputs): TouchedZones {
  const defaults = encodeAthxState(DEFAULT_INPUTS)
  return {
    endurance: encodeAthxState({ ...DEFAULT_INPUTS, endurance: inputs.endurance }) !== defaults,
    metcon: encodeAthxState({ ...DEFAULT_INPUTS, metcon: inputs.metcon }) !== defaults,
  }
}

function computeScores(inputs: AthleteInputs, touched: TouchedZones): ComputedScores {
  const hasStrength =
    inputs.lifts.press1RM > 0 || inputs.lifts.squat.value > 0 || inputs.lifts.deadlift.value > 0
  const hasEndurance =
    touched.endurance &&
    inputs.endurance.runPaceSecPerKm > 0 &&
    inputs.endurance.rowPaceSecPer500 > 0

  const strength = hasStrength ? strengthTotal(inputs.lifts) : null
  const enduranceMetres = hasEndurance ? enduranceDistance(inputs.endurance, inputs.division) : null

  let metcon: MetconResult | null = null
  if (touched.metcon && inputs.metcon.mode === 'splits') {
    metcon = metconTimeFromSplits(inputs.metcon.splits)
  } else if (touched.metcon) {
    const r = inputs.metcon.rates
    if (r.skiCalPerMin > 0 && r.gtohRepsPerMin > 0 && r.boxRepsPerMin > 0) {
      metcon = metconTime(r, inputs.division, inputs.gender)
    }
  }

  return { strength, enduranceMetres, metcon }
}

export function AthxBenchmarkCalculator() {
  const [inputs, setInputs] = useState<AthleteInputs>(DEFAULT_INPUTS)
  const [showMetcon, setShowMetcon] = useState(false)
  const [touched, setTouched] = useState<TouchedZones>(UNTOUCHED)
  const dirtyRef = useRef(false)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    const params = new URLSearchParams(window.location.search)
    if (hasAthxStateParams(params)) {
      const decoded = decodeAthxState(params)
      const decodedTouched = touchedFromShared(decoded)
      setInputs(decoded)
      setTouched(decodedTouched)
      if (decodedTouched.metcon) setShowMetcon(true)
    }
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  const updateInputs = useCallback((updater: (prev: AthleteInputs) => AthleteInputs) => {
    dirtyRef.current = true
    setInputs(updater)
  }, [])

  const scores = useMemo(() => computeScores(inputs, touched), [inputs, touched])

  useEffect(() => {
    if (!dirtyRef.current) return
    const id = setTimeout(() => {
      const qs = encodeAthxState(inputs)
      window.history.replaceState(null, '', `?${qs}`)
    }, 400)
    return () => clearTimeout(id)
  }, [inputs])

  const buildLink = useCallback(() => {
    const qs = encodeAthxState(inputs)
    return `${window.location.origin}/athx-benchmark-calculator?${qs}`
  }, [inputs])

  const hasAnyScore =
    scores.strength != null || scores.enduranceMetres != null || scores.metcon != null

  const buildShareSpec = useCallback(
    () =>
      buildAthxShareSpec({
        strengthTotal: scores.strength?.total ?? null,
        enduranceMetres: scores.enduranceMetres ?? null,
        metconSeconds: scores.metcon?.seconds ?? null,
        metconCapped: scores.metcon?.capped ?? false,
        division: inputs.division,
        gender: inputs.gender,
        buildLink,
      }),
    [scores, inputs.division, inputs.gender, buildLink]
  )
  const share = useWorkoutShare(buildShareSpec)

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
      <ToolPage wide>
        <Breadcrumbs
          items={[{ label: 'ATHX Benchmark Calculator', href: '/athx-benchmark-calculator' }]}
        />
        <PageTitle
          eyebrow="ATHX · Calculator"
          title="ATHX Benchmark Calculator"
          description="Enter what you know — strength, endurance, and MetCon (optional) — for live scores."
        />

        <AthxQuickStart />

        <div
          data-testid="tool"
          className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start"
        >
          <ToolPanel title="Your numbers">
            <div className="space-y-6">
              <DivisionToggle
                division={inputs.division}
                gender={inputs.gender}
                onDivisionChange={(d) => updateInputs((prev) => ({ ...prev, division: d }))}
                onGenderChange={(g) => updateInputs((prev) => ({ ...prev, gender: g }))}
              />
              <div className="border-t-2 border-ink pt-5 dark:border-bone">
                <StrengthInputs
                  lifts={inputs.lifts}
                  onChange={(lifts) => updateInputs((prev) => ({ ...prev, lifts }))}
                />
              </div>
              <div className="border-t-2 border-ink pt-5 dark:border-bone">
                <EnduranceInputs
                  endurance={inputs.endurance}
                  onChange={(endurance) => {
                    setTouched((t) => ({ ...t, endurance: true }))
                    updateInputs((prev) => ({ ...prev, endurance }))
                  }}
                />
              </div>
              <MoreOptions
                key={showMetcon ? 'metcon-open' : 'metcon-closed'}
                label="Add MetCon scores (optional)"
                defaultOpen={showMetcon}
                changed={touched.metcon ? ['MetCon entered'] : []}
              >
                <MetconInputs
                  metcon={inputs.metcon}
                  onChange={(metcon) => {
                    setTouched((t) => ({ ...t, metcon: true }))
                    updateInputs((prev) => ({ ...prev, metcon }))
                  }}
                />
              </MoreOptions>
            </div>
          </ToolPanel>

          {hasAnyScore && (
            <div className="sticky bottom-0 z-30 border-2 border-ink bg-bone px-3 py-2 dark:border-bone dark:bg-ink lg:hidden">
              <div className="mx-auto flex max-w-4xl items-center gap-3">
                <dl className="flex min-w-0 flex-1 flex-wrap gap-x-4 gap-y-0.5 font-mono text-xs">
                  {scores.strength != null && (
                    <div className="flex gap-1">
                      <dt className="text-fg-muted">Strength</dt>
                      <dd className="font-bold text-fg">{scores.strength.total.toFixed(1)} kg</dd>
                    </div>
                  )}
                  {scores.enduranceMetres != null && (
                    <div className="flex gap-1">
                      <dt className="text-fg-muted">Endurance</dt>
                      <dd className="font-bold text-fg">
                        {(scores.enduranceMetres / 1000).toFixed(2)} km
                      </dd>
                    </div>
                  )}
                  {scores.metcon != null && (
                    <div className="flex gap-1">
                      <dt className="text-fg-muted">MetCon</dt>
                      <dd className="font-bold text-fg">
                        {Math.floor(scores.metcon.seconds / 60)}:
                        {String(Math.round(scores.metcon.seconds % 60)).padStart(2, '0')}
                      </dd>
                    </div>
                  )}
                </dl>
                <a
                  href="#athx-scores"
                  className="inline-flex min-h-[44px] shrink-0 items-center border-2 border-ink px-3 font-mono text-[10px] font-bold uppercase tracking-widest !no-underline dark:border-bone"
                >
                  Details
                </a>
              </div>
            </div>
          )}

          <div id="athx-scores" className="scroll-mt-24 space-y-4 lg:sticky lg:top-24">
            <ResultPanel
              strength={scores.strength}
              enduranceMetres={scores.enduranceMetres}
              metcon={scores.metcon}
              division={inputs.division}
              gender={inputs.gender}
            />
            {hasAnyScore && (
              <div className="border-t-2 border-ink pt-4 dark:border-bone">
                <WorkoutShareMenu controller={share} />
              </div>
            )}
          </div>
        </div>

        <section aria-labelledby="how-we-calculate-heading">
          <h2 id="how-we-calculate-heading">How we calculate this</h2>
          <p>
            New to the format? See <Link href="/blog/what-is-athx">What is ATHX?</Link> for a full
            rundown of the three zones before diving into the ledger below.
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
        </section>

        {hasAnyScore && (
          <FeedbackWidget generatorId="athx-benchmark-calculator" label="Rate this calculator" />
        )}

        <FaqSection faqs={ATHX_FAQS} headingId="athx-faq-heading" />

        <nav aria-labelledby="athx-related-heading" className={LINK_LIST}>
          <h2 id="athx-related-heading">Related tools</h2>
          <ul>
            <li>
              <Link href="/hyrox-pacing-calculator">HYROX Pacing Calculator</Link>
            </li>
            <li>
              <Link href="/hyrox-workout-generator">HYROX Workout Generator</Link>
            </li>
          </ul>
        </nav>
      </ToolPage>
    </>
  )
}
