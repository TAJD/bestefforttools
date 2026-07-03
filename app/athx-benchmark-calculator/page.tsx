'use client'

import { Suspense, useCallback, useEffect, useMemo, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { PageTitle } from '@/components/ui/page-title'
import { QuickStartGuide } from '@/components/QuickStartGuide'
import { ClipboardList, Gauge, BarChart3 } from 'lucide-react'
import { strengthTotal, enduranceDistance, metconTime } from '@/lib/athx/scoring'
import type { StrengthBreakdown, MetconResult } from '@/lib/athx/scoring'
import {
  encodeAthxState,
  decodeAthxState,
  hasAthxStateParams,
  DEFAULT_INPUTS,
} from '@/lib/athx/urlState'
import type { AthleteInputs } from '@/lib/athx/types'
import { DivisionToggle } from './components/DivisionToggle'
import { StrengthInputs } from './components/StrengthInputs'
import { EnduranceInputs } from './components/EnduranceInputs'
import { MetconInputs } from './components/MetconInputs'
import { ResultPanel } from './components/ResultPanel'
import { ProfileRadar } from './components/ProfileRadar'
import { PlacingPanel } from './components/PlacingPanel'
import { ShareBar } from './components/ShareBar'

interface ComputedScores {
  strength: StrengthBreakdown | null
  enduranceMetres: number | null
  metcon: MetconResult | null
}

function computeScores(inputs: AthleteInputs): ComputedScores {
  const hasStrength =
    inputs.lifts.press1RM > 0 || inputs.lifts.squat.value > 0 || inputs.lifts.deadlift.value > 0
  const hasEndurance = inputs.endurance.runPaceSecPerKm > 0 && inputs.endurance.rowPaceSecPer500 > 0

  const strength = hasStrength ? strengthTotal(inputs.lifts) : null
  const enduranceMetres = hasEndurance ? enduranceDistance(inputs.endurance, inputs.division) : null

  let metcon: MetconResult | null = null
  if (inputs.metcon.mode === 'splits') {
    const s = inputs.metcon.splits
    const stationTimes = [
      s.ski1Sec,
      s.gtohSec,
      s.sandbagSec,
      s.boxSec,
      s.lungeSec,
      s.burpeeSec,
      s.ski2Sec,
    ]
    const total = stationTimes.reduce((a, b) => a + b, 0) + 6 * 6
    metcon =
      total > 1500 ? { seconds: 1500, capped: true } : { seconds: Math.round(total), capped: false }
  } else {
    const r = inputs.metcon.rates
    if (r.skiCalPerMin > 0 && r.gtohRepsPerMin > 0 && r.boxRepsPerMin > 0) {
      metcon = metconTime(r, inputs.division, inputs.gender)
    }
  }

  return { strength, enduranceMetres, metcon }
}

function AthxPageInner() {
  const searchParams = useSearchParams()
  const router = useRouter()

  const [inputs, setInputs] = useState<AthleteInputs>(() => {
    const params = new URLSearchParams(searchParams?.toString() ?? '')
    if (hasAthxStateParams(params)) return decodeAthxState(params)
    return DEFAULT_INPUTS
  })
  const [showMetcon, setShowMetcon] = useState(false)

  const scores = useMemo(() => computeScores(inputs), [inputs])

  // Debounce URL writes — don't thrash the URL on every keystroke
  useEffect(() => {
    const id = setTimeout(() => {
      const qs = encodeAthxState(inputs)
      router.replace(`?${qs}`, { scroll: false })
    }, 400)
    return () => clearTimeout(id)
  }, [inputs, router])

  const buildLink = useCallback(() => {
    const qs = encodeAthxState(inputs)
    return `${window.location.origin}/athx-benchmark-calculator?${qs}`
  }, [inputs])

  const hasAnyScore =
    scores.strength != null || scores.enduranceMetres != null || scores.metcon != null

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

      <QuickStartGuide
        eyebrow="/ How This Works"
        title="How This Works"
        subtitle="Three steps from a blank form to your zone scores."
        headingLevel="h2"
        storageKey="athx-quick-start-dismissed"
        showCta={false}
        steps={[
          {
            icon: ClipboardList,
            title: 'Enter what you know',
            description: 'Partial scores are fine — strength, endurance, or MetCon alone all work.',
          },
          {
            icon: Gauge,
            title: 'Add MetCon (optional)',
            description: 'Splits or rates refine your estimate — leave it collapsed to skip.',
          },
          {
            icon: BarChart3,
            title: 'Read your scores',
            description: 'Zone scores and rank-sum update live as you type.',
          },
        ]}
      />

      {/* Division + Gender */}
      <DivisionToggle
        division={inputs.division}
        gender={inputs.gender}
        onDivisionChange={(d) => setInputs((prev) => ({ ...prev, division: d }))}
        onGenderChange={(g) => setInputs((prev) => ({ ...prev, gender: g }))}
      />

      {/* Input sections */}
      <div className="space-y-8 divide-y divide-ink/10 dark:divide-bone/10">
        <StrengthInputs
          lifts={inputs.lifts}
          onChange={(lifts) => setInputs((prev) => ({ ...prev, lifts }))}
        />

        <div className="pt-6">
          <EnduranceInputs
            endurance={inputs.endurance}
            onChange={(endurance) => setInputs((prev) => ({ ...prev, endurance }))}
          />
        </div>

        <div className="pt-6">
          <button
            type="button"
            onClick={() => setShowMetcon((v) => !v)}
            aria-expanded={showMetcon}
            aria-controls="metcon-section"
            className="flex items-center gap-2 text-sm font-medium text-fg hover:underline dark:text-bone"
          >
            <span aria-hidden="true">{showMetcon ? '▾' : '▸'}</span>
            Add MetCon scores (optional — refines your estimate)
          </button>
          {showMetcon && (
            <div id="metcon-section" className="mt-4">
              <MetconInputs
                metcon={inputs.metcon}
                onChange={(metcon) => setInputs((prev) => ({ ...prev, metcon }))}
              />
            </div>
          )}
        </div>
      </div>

      {/* Results */}
      <ResultPanel
        strength={scores.strength}
        enduranceMetres={scores.enduranceMetres}
        metcon={scores.metcon}
        division={inputs.division}
        gender={inputs.gender}
      />

      {/* Tier B empty states */}
      <div className="space-y-4">
        <ProfileRadar />
        <PlacingPanel />
      </div>

      {/* Share */}
      {hasAnyScore && (
        <div className="space-y-1">
          <ShareBar buildLink={buildLink} />
        </div>
      )}

      {/* Transparency ledger */}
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

      {/* FAQ */}
      <section aria-labelledby="faq-heading" className="space-y-3">
        <h2 id="faq-heading" className="text-xl font-semibold text-fg dark:text-bone">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2">
          {FAQS.map((faq) => (
            <details key={faq.q} className="rounded-none border border-ink dark:border-bone">
              <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
                {faq.q}
              </summary>
              <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
                {faq.a}
              </div>
            </details>
          ))}
        </div>
      </section>
    </div>
  )
}

const FAQS = [
  {
    q: 'What is ATHX?',
    a: 'ATHX is a 2.5-hour hybrid fitness competition with three scored zones: Strength (20 min, three lifts), Endurance (30-min window, 22-min cap, alternating run and row), and MetCon X (30-min window, 25-min cap). Athletes are ranked by rank-sum across all three zones — lowest total placing wins.',
  },
  {
    q: 'Why is the scoring interpretation labeled unverified?',
    a: "The ATHX format is reconstructed from public sources rather than an official scoring document. The 'loads' interpretation of the strength total and the rank-sum aggregation method are both strongly corroborated, but neither is stated verbatim on the official site. We surface that uncertainty rather than present our best guess as fact.",
  },
  {
    q: 'Should I enter my 1RM or my actual rep-max?',
    a: "If you know your actual 3RM back squat or 5RM deadlift, enter it directly using the '3RM' / '5RM' toggle — that's the most accurate input. If you only know your 1RM, the calculator estimates the rep-max load via the Epley formula, which is a common but approximate method.",
  },
  {
    q: 'How is the endurance distance calculated?',
    a: 'The calculator simulates the full 22-minute test segment by segment. It starts you on the run (confirmed for individuals), counts full 750m or 1,000m segments, adds a small transition penalty between modalities, and tallies the remaining metres if you run out of time mid-segment.',
  },
  {
    q: 'What are the MetCon X stations?',
    a: 'Based on public sources: ski erg, 30 alternating DB ground-to-overhead, 30m sandbag carry, 30 box jump-overs, DB walking lunge, burpee broad jump, and a closing ski erg. The closing ski erg and the exact lunge / burpee distances for the individual division are not independently verified. Check athxgames.com/workouts/2026 before competing.',
  },
]

export default function AthxBenchmarkCalculatorPage() {
  return (
    <Suspense fallback={null}>
      <AthxPageInner />
    </Suspense>
  )
}
