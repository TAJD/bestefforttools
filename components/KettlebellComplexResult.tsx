import React, { useId } from 'react'

import { KettlebellPositionTrail } from '@/components/KettlebellPositionTrail'
import type { GeneratedComplex } from '@/types/kettlebellComplex'

const GRIP_LABEL: Record<number, string> = { 1: 'Low grip', 2: 'Moderate grip', 3: 'High grip' }

interface KettlebellComplexResultProps {
  complex: GeneratedComplex
  headingLevel?: 2 | 3
}

export const KettlebellComplexResult: React.FC<KettlebellComplexResultProps> = ({
  complex,
  headingLevel = 3,
}) => {
  const sequenceId = useId()
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <>
      <KettlebellPositionTrail trail={complex.trail} className="mt-5" />

      <Heading
        id={sequenceId}
        className="mt-6 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted"
      >
        The sequence
      </Heading>
      <ol aria-labelledby={sequenceId} className="mt-2 divide-y divide-ink/20 dark:divide-bone/20">
        {complex.steps.map((step, index) => (
          <li key={step.movement.id} className="py-3">
            {step.descendTo && (
              <p className="mb-2 font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                <span aria-hidden="true">↓ </span>Lower to {step.descendTo}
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
            {step.movement.cue && <p className="mt-1 text-sm text-fg-muted">{step.movement.cue}</p>}
          </li>
        ))}
      </ol>

      <Heading className="mt-6 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
        What it costs
      </Heading>
      <dl className="mt-2 grid grid-cols-3 gap-3">
        <div>
          <dt className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
            Relative load
          </dt>
          <dd className="font-mono text-lg font-bold text-fg">{complex.metrics.relativeLoad}</dd>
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
    </>
  )
}

export default KettlebellComplexResult
