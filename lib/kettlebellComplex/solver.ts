import type {
  BellPosition,
  ComplexGenConfig,
  ComplexMetrics,
  ComplexMovement,
  DrivePattern,
  GeneratedComplex,
  PrescribedMovement,
  TrailPoint,
} from '@/types/kettlebellComplex'
import { COMPLEX_MOVEMENTS, displayName, tagsFor } from './movements'
import { nameComplex } from './naming'
import {
  canAppend,
  hasEnoughPositions,
  isBallistic,
  isLegalSequence,
  MAX_LENGTH,
  MIN_LENGTH,
  POSITION_HEIGHT,
} from './grammar'

const HOLD_SECONDS_PER_REP = 5
const MIN_HOLD_SECONDS = 10

export { isLegalSequence }

export class ComplexConstraintError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'ComplexConstraintError'
  }
}

function shuffled<T>(items: readonly T[], rng: () => number): T[] {
  const out = [...items]
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[out[i], out[j]] = [out[j], out[i]]
  }
  return out
}

/**
 * Exhaustive depth-first walk with backtracking. The vocabulary is small
 * enough that this always finds a legal complex when one exists, so a failure
 * is a real "no legal path" rather than a run of bad luck.
 */
function search(
  pool: ComplexMovement[],
  length: number,
  rng: () => number
): ComplexMovement[] | null {
  const path: ComplexMovement[] = []

  const walk = (): boolean => {
    if (path.length === length) return hasEnoughPositions(path)
    for (const candidate of shuffled(pool, rng)) {
      if (!canAppend(path, candidate, length)) continue
      path.push(candidate)
      if (walk()) return true
      path.pop()
    }
    return false
  }

  return walk() ? [...path] : null
}

function eligibleMovements(config: ComplexGenConfig): ComplexMovement[] {
  const excluded = new Set(config.exclude ?? [])
  const banned = new Set(config.bannedIds ?? [])
  return COMPLEX_MOVEMENTS.filter((movement) => {
    if (banned.has(movement.id)) return false
    if (config.bells === 'double' && !movement.doublesCompatible) return false
    if (config.bells === 'single' && movement.doublesOnly) return false
    return tagsFor(movement).every((tag) => !excluded.has(tag))
  })
}

function repsAt(index: number, config: ComplexGenConfig): number {
  switch (config.repScheme) {
    case 'flat':
      return config.baseReps
    case 'ascending':
      return config.baseReps + index
    case 'descending':
      return Math.max(1, config.baseReps - index)
  }
}

function prescribe(
  sequence: readonly ComplexMovement[],
  config: ComplexGenConfig
): PrescribedMovement[] {
  return sequence.map((movement, index) => {
    const reps = repsAt(index, config)
    const name = displayName(movement, config.bells)
    const previous = index === 0 ? 'ground' : sequence[index - 1].to
    const descendTo = movement.from === previous ? null : movement.from
    return movement.isHold
      ? {
          movement,
          displayName: name,
          descendTo,
          amount: Math.max(MIN_HOLD_SECONDS, reps * HOLD_SECONDS_PER_REP),
          unit: 'seconds' as const,
        }
      : { movement, displayName: name, descendTo, amount: reps, unit: 'reps' as const }
  })
}

function buildTrail(sequence: readonly ComplexMovement[]): TrailPoint[] {
  const trail: TrailPoint[] = [{ position: 'ground', stepIndex: null }]
  sequence.forEach((movement, stepIndex) => {
    if (movement.from !== trail[trail.length - 1].position) {
      trail.push({ position: movement.from, stepIndex: null })
    }
    trail.push({ position: movement.to, stepIndex })
  })
  trail.push({ position: 'ground', stepIndex: null })
  return trail
}

function repEquivalent(step: PrescribedMovement): number {
  return step.unit === 'seconds' ? step.amount / HOLD_SECONDS_PER_REP : step.amount
}

function measure(steps: PrescribedMovement[]): ComplexMetrics {
  const relativeLoad = steps.reduce(
    (total, step) => total + step.amount * step.movement.relativeCostPerUnit,
    0
  )
  const gripIndex = steps.reduce(
    (total, step) => total + repEquivalent(step) * step.movement.gripCost,
    0
  )
  const drivePatterns: DrivePattern[] = []
  steps.forEach((step) => {
    if (!drivePatterns.includes(step.movement.drive)) drivePatterns.push(step.movement.drive)
  })
  const peak = steps.reduce<BellPosition>(
    (highest, step) =>
      POSITION_HEIGHT[step.movement.to] > POSITION_HEIGHT[highest] ? step.movement.to : highest,
    'ground'
  )

  return {
    relativeLoad: Math.round(relativeLoad * 10) / 10,
    gripIndex: Math.round(gripIndex),
    drivePatterns,
    ballisticCount: steps.filter((step) => isBallistic(step.movement)).length,
    peak,
  }
}

function warningsFor(steps: PrescribedMovement[], metrics: ComplexMetrics): string[] {
  const warnings = [
    'Bell weight is capped by the weakest link — the whole complex runs at the load of the hardest single movement in it.',
  ]
  if (metrics.ballisticCount >= 2) {
    warnings.unshift(
      `${metrics.ballisticCount} ballistics land here. Swing, clean, snatch and high pull are one hip drive at different heights, so the posterior-chain cost stacks even though the movements read as varied.`
    )
  }
  if (steps.some((step) => step.movement.technicalDemand === 3)) {
    warnings.push(
      'Contains a high-skill movement. Technique degrades before strength does — stop the set when the shape goes, not when the reps run out.'
    )
  }
  return warnings
}

export function generateComplex(config: ComplexGenConfig): GeneratedComplex {
  if (
    !Number.isInteger(config.length) ||
    config.length < MIN_LENGTH ||
    config.length > MAX_LENGTH
  ) {
    throw new ComplexConstraintError(
      `A complex is ${MIN_LENGTH}-${MAX_LENGTH} movements; ${config.length} was requested.`
    )
  }
  if (!Number.isInteger(config.baseReps) || config.baseReps < 1) {
    throw new ComplexConstraintError('Base reps must be a whole number of at least 1.')
  }

  const rng = config.rng ?? Math.random
  const sequence = search(eligibleMovements(config), config.length, rng)
  if (!sequence) {
    throw new ComplexConstraintError(
      `No complex of ${config.length} movements can be built from the movements left after your exclusions. Allow more movements, or shorten the complex.`
    )
  }

  const steps = prescribe(sequence, config)
  const metrics = measure(steps)

  return {
    name: nameComplex(config.bells, sequence),
    steps,
    trail: buildTrail(sequence),
    metrics,
    warnings: warningsFor(steps, metrics),
  }
}
