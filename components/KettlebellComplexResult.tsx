import React, { useId } from 'react'

import { KettlebellPositionTrail } from '@/components/KettlebellPositionTrail'
import type { BellCount, GeneratedComplex } from '@/types/kettlebellComplex'

const GRIP_LABEL: Record<number, string> = { 1: 'Low grip', 2: 'Moderate grip', 3: 'High grip' }

const HOW_TO_RUN: Record<BellCount, string> = {
  single:
    'work through every movement in order on one side without setting the bell down, then repeat on the other side. That is one round. Rest fully before the next.',
  double:
    'work through every movement in order with both bells, without setting them down. That is one round. Rest fully before the next.',
}

interface KettlebellComplexResultProps {
  complex: GeneratedComplex
  bells: BellCount
  headingLevel?: 2 | 3
}

export const KettlebellComplexResult: React.FC<KettlebellComplexResultProps> = ({
  complex,
  bells,
  headingLevel = 3,
}) => {
  const sequenceId = useId()
  const Heading = headingLevel === 2 ? 'h2' : 'h3'

  return (
    <>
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
              <span className="font-mono text-sm font-bold text-fg">{step.amount} reps</span>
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

      <p className="mt-3 border-l-4 border-ink bg-surface-2 p-3 text-sm text-fg dark:border-lime dark:bg-ink">
        <strong>How to run it:</strong> {HOW_TO_RUN[bells]}
      </p>

      <Heading className="mt-6 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
        Bell path
      </Heading>
      <KettlebellPositionTrail trail={complex.trail} className="mt-2" />

      <Heading className="mt-6 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
        Load summary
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
          <dd className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
            {complex.metrics.drivePatterns.join(' · ')}
          </dd>
        </div>
      </dl>
      <p className="mt-2 text-xs text-fg-muted">
        Use these to compare complexes with each other. Relative load is a weighted rep total, grip
        index is how hard the chain is on your hands, and drive patterns counts distinct movement
        types. None of them is a difficulty rating.
      </p>

      <ul className="mt-5 space-y-2">
        {complex.warnings.map((warning) => (
          <li
            key={warning}
            className="border-l-4 border-ink bg-surface-2 p-3 text-sm text-fg dark:border-lime dark:bg-ink"
          >
            {warning}
          </li>
        ))}
      </ul>
    </>
  )
}

export default KettlebellComplexResult
