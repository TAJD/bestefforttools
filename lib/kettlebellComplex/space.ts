import type { BellCount, ComplexMovement } from '@/types/kettlebellComplex'
import { COMPLEX_MOVEMENTS } from './movements'
import {
  isBallistic,
  MAX_CONSECUTIVE_HIGH_GRIP,
  MAX_CONSECUTIVE_SAME_DRIVE,
  MAX_LENGTH,
  MIN_LENGTH,
  POSITION_HEIGHT,
  requiredPositions,
} from './grammar'

export type Sequence = readonly ComplexMovement[]

interface Space {
  sequences: readonly Sequence[]
  /** POSITION_HEIGHT of each sequence's highest position, index-aligned. */
  peaks: Uint8Array
}

const cache = new Map<string, Space>()

export function vocabularyFor(bells: BellCount): readonly ComplexMovement[] {
  return bells === 'double'
    ? COMPLEX_MOVEMENTS.filter((movement) => movement.doublesCompatible)
    : COMPLEX_MOVEMENTS.filter((movement) => !movement.doublesOnly)
}

/**
 * Every legal complex of this length for this bell count, in canonical order
 * (depth-first over COMPLEX_MOVEMENTS order, so lexicographic by vocabulary
 * index). Exclusions are not applied here: legality never depends on which
 * other movements are available, so the legal complexes for a filtered pool
 * are exactly the ones whose movements all sit in that pool.
 *
 * The walk mirrors `canAppend` with incremental state instead of rescanning
 * the prefix, which is what keeps first-use enumeration cheap on a phone.
 * space.test.ts checks it against `canAppend` exhaustively.
 */
export function legalSequences(bells: BellCount, length: number): readonly Sequence[] {
  return space(bells, length).sequences
}

export function legalPeakHeights(bells: BellCount, length: number): Uint8Array {
  return space(bells, length).peaks
}

function space(bells: BellCount, length: number): Space {
  const key = `${bells}:${length}`
  const cached = cache.get(key)
  if (cached) return cached

  const vocabulary = vocabularyFor(bells)
  const from = vocabulary.map((m) => POSITION_HEIGHT[m.from])
  const to = vocabulary.map((m) => POSITION_HEIGHT[m.to])
  const drive = vocabulary.map((m) => m.drive)
  const ballistic = vocabulary.map(isBallistic)
  const highGrip = vocabulary.map((m) => m.gripCost === 3)
  const hold = vocabulary.map((m) => m.isHold === true)
  const familyBit = vocabulary.map((m) =>
    m.family === 'clean' ? 1 : m.family === 'snatch' ? 2 : 0
  )
  const minPositions = requiredPositions(length)
  const ballisticCutoff = Math.ceil(length / 2)

  const out: Sequence[] = []
  const peaks: number[] = []
  const path: number[] = []
  const used = new Array<boolean>(vocabulary.length).fill(false)

  const walk = (
    height: number,
    driveRun: number,
    gripRun: number,
    holdUsed: boolean,
    visited: number,
    peak: number,
    families: number
  ) => {
    const depth = path.length
    if (depth === length) {
      if (popcount(visited) >= minPositions) {
        out.push(path.map((i) => vocabulary[i]))
        peaks.push(peak)
      }
      return
    }
    const lastDrive = depth === 0 ? null : drive[path[depth - 1]]
    for (let i = 0; i < vocabulary.length; i++) {
      if (used[i] || familyBit[i] & families) continue
      if (depth === 0 ? from[i] !== 0 : from[i] === 0 || from[i] > height) continue
      if (ballistic[i] && depth >= ballisticCutoff) continue
      const nextDriveRun = drive[i] === lastDrive ? driveRun + 1 : 1
      if (nextDriveRun > MAX_CONSECUTIVE_SAME_DRIVE) continue
      const nextGripRun = highGrip[i] ? gripRun + 1 : 0
      if (nextGripRun > MAX_CONSECUTIVE_HIGH_GRIP) continue
      if (hold[i] && holdUsed) continue
      used[i] = true
      path.push(i)
      walk(
        to[i],
        nextDriveRun,
        nextGripRun,
        holdUsed || hold[i],
        visited | (1 << to[i]),
        Math.max(peak, to[i]),
        families | familyBit[i]
      )
      path.pop()
      used[i] = false
    }
  }
  walk(0, 0, 0, false, 0, 0, 0)

  const result = { sequences: out, peaks: Uint8Array.from(peaks) }
  cache.set(key, result)
  return result
}

function popcount(bits: number): number {
  let count = 0
  for (let b = bits; b; b &= b - 1) count++
  return count
}

export const LENGTHS: readonly number[] = Array.from(
  { length: MAX_LENGTH - MIN_LENGTH + 1 },
  (_, i) => MIN_LENGTH + i
)

export const sequenceKey = (sequence: Sequence): string =>
  sequence.map((movement) => movement.id).join('>')
