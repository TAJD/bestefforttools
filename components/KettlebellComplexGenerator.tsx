'use client'

import React, { useCallback, useId, useState } from 'react'

import { Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FeedbackWidget } from '@/components/FeedbackWidget'
import { KettlebellPositionTrail } from '@/components/KettlebellPositionTrail'
import { WorkoutShareMenu } from '@/components/WorkoutShareMenu'
import { KettlebellComplexPrintCard } from '@/components/KettlebellComplexPrintCard'
import { generateComplex, ComplexConstraintError } from '@/lib/kettlebellComplex/solver'
import {
  encodeComplexSetup,
  isStaleLink,
  type ComplexSetup,
} from '@/lib/kettlebellComplex/shareLink'
import { makeSeed, rngFromSeed } from '@/lib/seededRng'
import type { ShareSpec } from '@/lib/sharePayload'
import { useWorkoutShare } from '@/lib/useWorkoutShare'
import type { BellCount, GeneratedComplex, MovementTag, RepScheme } from '@/types/kettlebellComplex'

interface KettlebellComplexGeneratorProps {
  /**
   * Chosen on the server so the first complex renders identically either side
   * of hydration.
   */
  initialSeed: string
  initialSetup?: Partial<ComplexSetup>
}

interface Outcome {
  complex: GeneratedComplex | null
  error: string | null
  setup: Omit<ComplexSetup, 'seed'>
}

const BELL_OPTIONS: { value: BellCount; label: string }[] = [
  { value: 'single', label: 'One bell' },
  { value: 'double', label: 'Two bells' },
]

const LENGTH_OPTIONS = [3, 4, 5]

const SCHEME_OPTIONS: { value: RepScheme; label: string }[] = [
  { value: 'descending', label: 'Descending' },
  { value: 'flat', label: 'Flat' },
  { value: 'ascending', label: 'Ascending' },
]

const EXCLUSION_OPTIONS: { value: MovementTag; label: string; hint: string }[] = [
  { value: 'overhead', label: 'No overhead', hint: 'Keeps the bell at rack or below' },
  {
    value: 'ballistic-loop',
    label: 'No swings or high pulls',
    hint: 'Cleans stay in — they are the only way to lift the bell',
  },
  { value: 'high-grip', label: 'No high-grip work', hint: 'Drops rows, carries and suitcase work' },
  { value: 'lunge', label: 'No lunges', hint: 'Drops every lunge variation' },
]

const CHIP =
  'inline-flex min-h-[44px] items-center justify-center border-2 border-ink px-3 font-mono text-[11px] font-bold uppercase tracking-widest text-fg transition-colors hover:bg-ink hover:text-bone has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-lime dark:border-bone dark:hover:bg-lime dark:hover:text-ink'
const CHIP_SELECTED = 'bg-ink text-bone dark:bg-lime dark:text-ink'
const LEGEND = 'mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted'
const GRIP_LABEL: Record<number, string> = { 1: 'Low grip', 2: 'Moderate grip', 3: 'High grip' }

function attempt(config: Omit<ComplexSetup, 'seed'>, seed: string): Outcome {
  try {
    return {
      complex: generateComplex({ ...config, rng: rngFromSeed(seed) }),
      error: null,
      setup: config,
    }
  } catch (thrown) {
    if (!(thrown instanceof ComplexConstraintError)) throw thrown
    return { complex: null, error: thrown.message, setup: config }
  }
}

/** A fresh seed can land on the complex already on screen; retry rather than show it again. */
const MAX_REROLLS = 8

function parseBaseReps(raw: string): number | null {
  if (!/^\d+$/.test(raw.trim())) return null
  const value = Number(raw)
  return value >= 1 && value <= 20 ? value : null
}

export const KettlebellComplexGenerator: React.FC<KettlebellComplexGeneratorProps> = ({
  initialSeed,
  initialSetup,
}) => {
  const groupId = useId()
  const [bells, setBells] = useState<BellCount>(initialSetup?.bells ?? 'single')
  const [length, setLength] = useState<number>(initialSetup?.length ?? 4)
  const [repScheme, setRepScheme] = useState<RepScheme>(initialSetup?.repScheme ?? 'descending')
  const [baseRepsInput, setBaseRepsInput] = useState<string>(String(initialSetup?.baseReps ?? 5))
  const [exclude, setExclude] = useState<MovementTag[]>(initialSetup?.exclude ?? [])
  const [seed, setSeed] = useState<string>(initialSeed)
  const [outcome, setOutcome] = useState<Outcome>(() =>
    attempt(
      {
        bells: initialSetup?.bells ?? 'single',
        length: initialSetup?.length ?? 4,
        repScheme: initialSetup?.repScheme ?? 'descending',
        baseReps: initialSetup?.baseReps ?? 5,
        exclude: initialSetup?.exclude ?? [],
      },
      initialSeed
    )
  )
  const { complex, error, setup } = outcome
  const parsedBaseReps = parseBaseReps(baseRepsInput)
  const repsInvalid = parsedBaseReps === null
  const staleLink = seed === initialSeed && initialSetup !== undefined && isStaleLink(initialSetup)

  const regenerate = useCallback(() => {
    const reps = parseBaseReps(baseRepsInput)
    if (reps === null) return
    const config = { bells, length, repScheme, baseReps: reps, exclude }
    let nextSeed = makeSeed()
    let next = attempt(config, nextSeed)
    for (let tries = 0; tries < MAX_REROLLS && next.complex?.name === complex?.name; tries++) {
      nextSeed = makeSeed()
      next = attempt(config, nextSeed)
    }
    setOutcome(next)
    setSeed(nextSeed)
  }, [bells, length, repScheme, baseRepsInput, exclude, complex])

  const buildShareSpec = useCallback((): ShareSpec | null => {
    if (!complex || !seed) return null
    const query = encodeComplexSetup({ ...setup, seed })
    return {
      card: {
        badge: 'COMPLEX',
        eyebrow: `${setup.bells === 'double' ? 'Two bells' : 'One bell'} · bell never touches down`,
        headline: complex.name,
        rows: complex.steps.flatMap((step) => [
          ...(step.descendTo ? [{ primary: '↓', secondary: `Lower to ${step.descendTo}` }] : []),
          {
            primary: step.unit === 'seconds' ? `${step.amount}s` : `${step.amount} reps`,
            secondary: step.displayName,
          },
        ]),
        footnote: 'Weakest link caps the bell weight',
        footerUrl: 'ironvolume.com/kettlebell-complex-generator',
        footerPill: `Seed ${seed}`,
      },
      textHeader: `${complex.name} — kettlebell complex`,
      textFooter: 'Bell never touches down. Weakest link caps the bell weight.',
      buildLink: () => `${window.location.origin}/kettlebell-complex-generator?${query}`,
      fileStem: `ironvolume-complex-${seed}`,
    }
  }, [complex, seed, setup])

  const share = useWorkoutShare(buildShareSpec)

  const toggleExclusion = (tag: MovementTag) =>
    setExclude((current) =>
      current.includes(tag) ? current.filter((t) => t !== tag) : [...current, tag]
    )

  return (
    <div className="space-y-6">
      <section
        aria-labelledby={`${groupId}-controls`}
        className="border-2 border-ink bg-surface-2 p-5 dark:border-bone dark:bg-ink-2"
      >
        <h2
          id={`${groupId}-controls`}
          className="mb-4 font-mono text-xs font-bold uppercase tracking-widest text-fg"
        >
          Build the complex
        </h2>

        <div className="grid gap-5 sm:grid-cols-2">
          <fieldset>
            <legend className={LEGEND}>Bells</legend>
            <div className="flex flex-wrap gap-2">
              {BELL_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={`${CHIP} ${bells === option.value ? CHIP_SELECTED : ''} cursor-pointer`}
                >
                  <input
                    type="radio"
                    name={`${groupId}-bells`}
                    value={option.value}
                    checked={bells === option.value}
                    onChange={() => setBells(option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className={LEGEND}>Movements</legend>
            <div className="flex flex-wrap gap-2">
              {LENGTH_OPTIONS.map((option) => (
                <label
                  key={option}
                  className={`${CHIP} ${length === option ? CHIP_SELECTED : ''} w-[52px] cursor-pointer`}
                >
                  <input
                    type="radio"
                    name={`${groupId}-length`}
                    value={option}
                    checked={length === option}
                    onChange={() => setLength(option)}
                    className="sr-only"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>

          <fieldset>
            <legend className={LEGEND}>Rep scheme</legend>
            <div className="flex flex-wrap gap-2">
              {SCHEME_OPTIONS.map((option) => (
                <label
                  key={option.value}
                  className={`${CHIP} ${repScheme === option.value ? CHIP_SELECTED : ''} cursor-pointer`}
                >
                  <input
                    type="radio"
                    name={`${groupId}-scheme`}
                    value={option.value}
                    checked={repScheme === option.value}
                    onChange={() => setRepScheme(option.value)}
                    className="sr-only"
                  />
                  {option.label}
                </label>
              ))}
            </div>
          </fieldset>

          <div>
            <label htmlFor={`${groupId}-reps`} className={`${LEGEND} block`}>
              Opening reps
            </label>
            <input
              id={`${groupId}-reps`}
              type="number"
              min={1}
              max={20}
              value={baseRepsInput}
              onChange={(event) => setBaseRepsInput(event.target.value)}
              aria-invalid={repsInvalid}
              aria-describedby={repsInvalid ? `${groupId}-reps-error` : undefined}
              className="h-[44px] w-24 border-2 border-ink bg-bone px-3 font-mono text-sm text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime dark:border-bone dark:bg-ink dark:text-bone"
            />
            {repsInvalid && (
              <p
                id={`${groupId}-reps-error`}
                role="alert"
                className="mt-1 font-mono text-[10px] font-bold uppercase tracking-widest text-danger-text"
              >
                Reps must be between 1 and 20
              </p>
            )}
          </div>
        </div>

        <fieldset className="mt-5">
          <legend className={LEGEND}>Leave out</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {EXCLUSION_OPTIONS.map((option) => (
              <label
                key={option.value}
                className="flex min-h-[44px] cursor-pointer items-start gap-3 border border-ink/30 p-2 dark:border-bone/30"
              >
                <input
                  type="checkbox"
                  checked={exclude.includes(option.value)}
                  onChange={() => toggleExclusion(option.value)}
                  className="mt-1 h-4 w-4 accent-lime focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lime"
                />
                <span>
                  <span className="block font-mono text-[11px] font-bold uppercase tracking-widest text-fg">
                    {option.label}
                  </span>
                  <span className="block text-xs text-fg-muted">{option.hint}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <Button
          type="button"
          onClick={regenerate}
          disabled={repsInvalid}
          className="mt-5 min-h-[44px] w-full"
        >
          Generate complex
        </Button>
      </section>

      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {complex
          ? `${complex.name} generated. ${complex.steps.length} movements, ${complex.steps
              .map((step) => step.displayName)
              .join(', ')}.`
          : error}
      </div>

      {error && (
        <section
          role="alert"
          className="border-2 border-danger-text bg-surface-2 p-5 dark:bg-ink-2"
          aria-labelledby={`${groupId}-error`}
        >
          <h2
            id={`${groupId}-error`}
            className="mb-2 font-mono text-xs font-bold uppercase tracking-widest text-danger-text"
          >
            No legal complex
          </h2>
          <p className="text-sm text-fg">{error}</p>
        </section>
      )}

      {complex && (
        <section
          aria-labelledby={`${groupId}-result`}
          className="border-2 border-ink bg-bone p-5 dark:border-bone dark:bg-ink-2"
        >
          {staleLink && (
            <p
              role="status"
              className="mb-4 border-l-4 border-lime bg-surface-2 p-3 text-sm text-fg dark:bg-ink"
            >
              This link was made with an older movement list. The complex below is rebuilt from the
              same seed and may differ from the one that was shared.
            </p>
          )}
          <h2
            id={`${groupId}-result`}
            className="font-display text-2xl tracking-wide text-fg sm:text-3xl"
          >
            {complex.name}
          </h2>
          <p className="mt-1 font-mono text-[10px] uppercase tracking-widest text-fg-muted">
            {complex.steps.length} movements · {setup.bells === 'double' ? 'two bells' : 'one bell'}{' '}
            · seed {seed}
          </p>

          <KettlebellPositionTrail trail={complex.trail} className="mt-5" />

          <h3
            id={`${groupId}-sequence`}
            className="mt-6 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted"
          >
            The sequence
          </h3>
          <ol
            aria-labelledby={`${groupId}-sequence`}
            className="mt-2 divide-y divide-ink/20 dark:divide-bone/20"
          >
            {complex.steps.map((step, index) => (
              <li key={step.movement.id} className="py-3">
                {step.descendTo && (
                  <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                    ↓ Lower to {step.descendTo}
                  </p>
                )}
                <div className="flex flex-wrap items-baseline gap-x-3">
                  <span className="font-mono text-sm font-bold text-fg-muted">{index + 1}</span>
                  <span className="font-mono text-sm font-bold text-fg">
                    {step.unit === 'seconds' ? `${step.amount}s` : `${step.amount} reps`}
                  </span>
                  <span className="text-base text-fg">{step.displayName}</span>
                  <span className="basis-full font-mono text-[10px] uppercase tracking-widest text-fg-muted sm:basis-auto">
                    {step.movement.from} → {step.movement.to} · {step.movement.drive} ·{' '}
                    {GRIP_LABEL[step.movement.gripCost]}
                  </span>
                </div>
              </li>
            ))}
          </ol>

          <h3 className="mt-6 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
            What it costs
          </h3>
          <dl className="mt-2 grid grid-cols-3 gap-3">
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                Relative load
              </dt>
              <dd className="font-mono text-lg font-bold text-fg">
                {complex.metrics.relativeLoad}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                Grip index
              </dt>
              <dd className="font-mono text-lg font-bold text-fg">{complex.metrics.gripIndex}</dd>
            </div>
            <div>
              <dt className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                Drive patterns
              </dt>
              <dd className="font-mono text-lg font-bold text-fg">
                {complex.metrics.drivePatterns.length}
              </dd>
            </div>
          </dl>
          <p className="mt-2 text-xs text-fg-muted">
            Relative load is a weighted rep sum for comparing complexes with each other. It is not a
            difficulty rating.
          </p>

          <ul className="mt-5 space-y-2">
            {complex.warnings.map((warning) => (
              <li
                key={warning}
                className="border-l-4 border-lime bg-surface-2 p-3 text-sm text-fg dark:bg-ink"
              >
                {warning}
              </li>
            ))}
          </ul>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <WorkoutShareMenu controller={share} disabled={!complex} />
            <Button type="button" variant="outline" size="lg" onClick={() => window.print()}>
              <Printer className="h-4 w-4" aria-hidden="true" />
              Print / save PDF
            </Button>
          </div>
          <KettlebellComplexPrintCard
            complex={complex}
            bells={setup.bells}
            shareQuery={seed ? encodeComplexSetup({ ...setup, seed }) : null}
          />
          <FeedbackWidget
            sourceUrl="/kettlebell-complex-generator"
            className="mt-5 flex flex-wrap items-center gap-3"
          />
        </section>
      )}
    </div>
  )
}

export default KettlebellComplexGenerator
