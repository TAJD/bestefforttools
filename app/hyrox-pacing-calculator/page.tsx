'use client'

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { PageTitle } from '@/components/ui/page-title'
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

const DIVISION_LABELS: Record<Division, string> = {
  open: 'Open',
  pro: 'Pro',
  doubles: 'Doubles',
  adaptive: 'Adaptive',
}

function PacingPageInner() {
  const searchParams = useSearchParams()
  const params = useMemo(() => new URLSearchParams(searchParams?.toString() ?? ''), [searchParams])
  const decoded = useMemo(
    () => (hasPacingSetupParams(params) ? decodePacingSetup(params) : null),
    [params]
  )

  const [hours, setHours] = useState<number>(() => {
    if (!decoded?.goalSeconds) return 1
    return Math.floor(decoded.goalSeconds / 3600)
  })
  const [minutes, setMinutes] = useState<number>(() => {
    if (!decoded?.goalSeconds) return 30
    return Math.floor((decoded.goalSeconds % 3600) / 60)
  })
  const [division, setDivision] = useState<Division>(() => decoded?.division ?? 'open')
  const [biasPercent, setBiasPercent] = useState<number>(() => decoded?.biasPercent ?? 0)
  const [result, setResult] = useState<PacingResult | null>(null)
  const [error, setError] = useState<string | null>(null)

  const autofiredRef = useRef(false)

  const handleCalculate = useCallback(() => {
    setError(null)
    const goalSeconds = hours * 3600 + minutes * 60
    try {
      const res = calculatePacing({
        goalSeconds,
        division,
        runStationBias: biasPercent / 100,
      })
      setResult(res)
    } catch (err) {
      if (err instanceof WorkoutValidationError) {
        setError(err.message)
      } else {
        setError('Unexpected error generating pacing plan.')
      }
      setResult(null)
    }
  }, [hours, minutes, division, biasPercent])

  // Auto-fire when arriving via a share link
  useEffect(() => {
    if (!decoded || autofiredRef.current) return
    autofiredRef.current = true
    handleCalculate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [decoded])

  const goalSeconds = hours * 3600 + minutes * 60

  const buildShareSpec = useCallback(() => {
    if (!result) return null
    return buildHyroxPacingShareSpec({ result, goalSeconds, biasPercent, division })
  }, [result, goalSeconds, biasPercent, division])

  const share = useWorkoutShare(buildShareSpec)

  const biasLabel =
    biasPercent === 0
      ? 'Balanced'
      : biasPercent > 0
        ? `Run-heavy +${biasPercent}%`
        : `Station-heavy ${biasPercent}%`

  const isProvisionalDivision = PROVISIONAL_DIVISIONS.has(division)

  return (
    <div className="mx-auto max-w-[95%] space-y-6 py-8 sm:max-w-4xl">
      <PageTitle title="HYROX Race-Day Pacing Calculator" />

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

      <p className="text-sm text-fg-muted">
        Enter your goal time and division to generate per-segment split targets for all 8 runs and 8
        stations. Splits sum exactly to your goal time.
      </p>

      {/* Controls */}
      <section aria-label="Pacing calculator inputs" className="space-y-4">
        {/* Goal time */}
        <fieldset className="space-y-1">
          <legend className="text-sm font-medium text-fg">Goal Time</legend>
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
                onChange={(e) => setHours(Math.max(0, Math.min(3, Number(e.target.value) || 0)))}
                className="h-12 w-16 rounded-none border-2 border-ink bg-bone px-2 text-center text-lg text-fg dark:border-bone dark:bg-ink-2 dark:text-bone"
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
                onChange={(e) => setMinutes(Math.max(0, Math.min(59, Number(e.target.value) || 0)))}
                className="h-12 w-20 rounded-none border-2 border-ink bg-bone px-2 text-center text-lg text-fg dark:border-bone dark:bg-ink-2 dark:text-bone"
                aria-label="Minutes"
              />
              <span className="text-fg" aria-hidden="true">
                min
              </span>
            </div>
          </div>
          <p className="text-xs text-fg-muted">30 min – 3 hours</p>
        </fieldset>

        {/* Division */}
        <div className="space-y-1">
          <label htmlFor="pace-division" className="text-sm font-medium text-fg">
            Division
          </label>
          <Select value={division} onValueChange={(v) => setDivision(v as Division)}>
            <SelectTrigger
              id="pace-division"
              className="h-12 w-48 rounded-none text-fg dark:border-bone dark:bg-ink-2"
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

        {/* Bias slider */}
        <div className="space-y-1">
          <label htmlFor="pace-bias" className="text-sm font-medium text-fg">
            Run / Station bias — {biasLabel}
          </label>
          <input
            id="pace-bias"
            type="range"
            min={-20}
            max={20}
            step={1}
            value={biasPercent}
            onChange={(e) => setBiasPercent(Number(e.target.value))}
            className="h-2 w-64 cursor-pointer accent-ink dark:accent-bone"
            aria-label="Run station bias"
            aria-valuetext={biasLabel}
          />
          <p className="text-xs text-fg-muted">
            Negative = more time in stations; positive = more time in runs
          </p>
        </div>

        {/* Calculate button */}
        <button
          type="button"
          onClick={handleCalculate}
          className="inline-flex min-h-[44px] items-center rounded-none border-2 border-ink bg-ink px-6 py-2 text-sm font-medium text-bone hover:bg-ink/90 dark:border-bone dark:bg-bone dark:text-ink dark:hover:bg-bone/90"
        >
          Calculate splits
        </button>
      </section>

      {/* Provisional caveat */}
      {isProvisionalDivision && (
        <div className="border-l-4 border-warning bg-warning px-4 py-3 text-sm text-warning-text">
          <strong>{DIVISION_LABELS[division]}</strong> splits are provisional estimates pending
          sourced race data. Use as a rough guide only.
        </div>
      )}

      {/* Error */}
      {error && (
        <p role="alert" className="text-sm text-danger-text">
          {error}
        </p>
      )}

      {/* Results table */}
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
                  <th scope="col" className="py-2 text-right font-semibold text-fg dark:text-bone">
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
                      <td className="py-2 pr-4 text-left text-fg dark:text-bone">{seg.label}</td>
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

          {/* Share */}
          <div className="mt-4">
            <WorkoutShareMenu controller={share} variant="solid" />
          </div>

          {/* Share link builder note */}
          <p className="mt-2 text-xs text-fg-muted">
            Share link encodes your goal, division, and bias — recipients see the same splits.
          </p>
        </section>
      )}

      {/* Attribution — always visible */}
      <p className="mt-6 text-xs text-fg-muted">
        Pacing benchmarks based on aggregated HYROX results data — treat as targets, not guarantees.
      </p>

      <section aria-labelledby="pacing-faq-heading" className="space-y-3">
        <h2 id="pacing-faq-heading" className="text-xl font-semibold text-fg dark:text-bone">
          Frequently Asked Questions
        </h2>
        <div className="space-y-2">
          <details className="rounded-none border border-ink dark:border-bone">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
              What is a HYROX pacing calculator?
            </summary>
            <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
              A HYROX pacing calculator takes your goal finish time and breaks it down into
              per-segment splits for each of the eight 1 km runs and eight work stations in a
              standard HYROX race. Iron Volume&apos;s calculator uses division-specific benchmarks
              from historical results data to distribute your total time in a way that matches how
              fast athletes in your division typically move through each segment.
            </div>
          </details>
          <details className="rounded-none border border-ink dark:border-bone">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
              How are the splits calculated?
            </summary>
            <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
              The calculator uses aggregated HYROX results data to model how much time athletes in
              your division spend on each station and run leg at a given total time. It then scales
              these ratios to your goal. The splits always sum exactly to your goal time — there is
              no rounding error or buffer built in.
            </div>
          </details>
          <details className="rounded-none border border-ink dark:border-bone">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
              What does the Run / Station bias slider do?
            </summary>
            <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
              The bias slider redistributes time between running segments and work stations without
              changing your total goal time. A negative bias allocates more time to stations and
              tighter splits to the runs — useful if your running is strong but you fade on the ski
              erg or sled push. A positive bias gives conservative station targets if you plan to
              make up time on the run legs.
            </div>
          </details>
          <details className="rounded-none border border-ink dark:border-bone">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
              How reliable are Doubles and Adaptive splits?
            </summary>
            <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
              Splits for Doubles and Adaptive divisions are marked provisional because the available
              results dataset is smaller than for Open and Pro. They are useful as a rough guide for
              pacing, but treat them with more caution than Open/Pro splits, which are based on a
              larger sample of published race data.
            </div>
          </details>
          <details className="rounded-none border border-ink dark:border-bone">
            <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-fg dark:text-bone">
              Can I use the calculator during race week?
            </summary>
            <div className="border-t border-ink/20 px-4 py-3 text-sm text-fg dark:border-bone/20 dark:text-fg-muted">
              Absolutely. Print or screenshot the split table and carry it to the event for mid-race
              reference or to brief your support team. The share link encodes your goal time,
              division, and bias setting, so your coach or partner can pull up the exact same plan
              on their phone at the venue.
            </div>
          </details>
        </div>
      </section>
    </div>
  )
}

export default function HyroxPacingCalculatorPage() {
  return (
    <Suspense fallback={null}>
      <PacingPageInner />
    </Suspense>
  )
}
