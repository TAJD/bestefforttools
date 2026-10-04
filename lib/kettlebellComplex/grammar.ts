import type { BellPosition, ComplexMovement } from '@/types/kettlebellComplex'

export const MIN_LENGTH = 2
export const MAX_LENGTH = 5
export const MAX_CONSECUTIVE_SAME_DRIVE = 2
export const MAX_CONSECUTIVE_HIGH_GRIP = 2
export const MIN_DISTINCT_POSITIONS = 2

export const POSITION_HEIGHT: Record<BellPosition, number> = {
  ground: 0,
  hang: 1,
  rack: 2,
  overhead: 3,
}

export const isBallistic = (movement: ComplexMovement) => movement.drive === 'ballistic'
const isHighGrip = (movement: ComplexMovement) => movement.gripCost === 3

function trailingRun(
  sequence: readonly ComplexMovement[],
  predicate: (movement: ComplexMovement) => boolean
): number {
  let run = 0
  for (let i = sequence.length - 1; i >= 0 && predicate(sequence[i]); i--) run++
  return run
}

export function requiredPositions(length: number): number {
  return length <= MIN_LENGTH ? 1 : MIN_DISTINCT_POSITIONS
}

export function hasEnoughPositions(sequence: readonly ComplexMovement[]): boolean {
  return new Set(sequence.map((movement) => movement.to)).size >= requiredPositions(sequence.length)
}

export function canAppend(
  prefix: readonly ComplexMovement[],
  candidate: ComplexMovement,
  length: number
): boolean {
  const position = prefix.length === 0 ? 'ground' : prefix[prefix.length - 1].to
  if (prefix.length === 0) {
    if (candidate.from !== 'ground') return false
  } else {
    if (candidate.from === 'ground') return false
    if (POSITION_HEIGHT[candidate.from] > POSITION_HEIGHT[position]) return false
  }
  if (prefix.some((movement) => movement.id === candidate.id)) return false
  if (candidate.family && prefix.some((movement) => movement.family === candidate.family)) {
    return false
  }

  if (isBallistic(candidate) && prefix.length >= Math.ceil(length / 2)) return false
  if (
    trailingRun(prefix, (movement) => movement.drive === candidate.drive) >=
    MAX_CONSECUTIVE_SAME_DRIVE
  ) {
    return false
  }
  if (isHighGrip(candidate) && trailingRun(prefix, isHighGrip) >= MAX_CONSECUTIVE_HIGH_GRIP) {
    return false
  }
  if (candidate.isHold && prefix.some((movement) => movement.isHold)) return false

  return true
}

/**
 * Whether a finished sequence satisfies every grammar rule. Exported so the
 * drive-pattern rule can be checked against hand-built sequences.
 */
export function isLegalSequence(movements: readonly ComplexMovement[]): boolean {
  const { length } = movements
  if (length < MIN_LENGTH || length > MAX_LENGTH) return false
  for (let i = 0; i < length; i++) {
    if (!canAppend(movements.slice(0, i), movements[i], length)) return false
  }
  return hasEnoughPositions(movements)
}
