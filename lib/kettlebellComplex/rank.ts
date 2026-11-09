import type { BellCount, ComplexMovement } from '@/types/kettlebellComplex'
import { MOVEMENT_GROUPS } from './movements'
import {
  isBallistic,
  MAX_CONSECUTIVE_HIGH_GRIP,
  MAX_CONSECUTIVE_SAME_DRIVE,
  POSITION_HEIGHT,
  requiredPositions,
} from './grammar'
import { vocabularyFor, type Sequence } from './space'

export type NamedPeak = 'hang' | 'rack' | 'overhead'

const PEAK_BY_HEIGHT: readonly NamedPeak[] = ['hang', 'hang', 'rack', 'overhead']

interface State {
  depth: number
  height: number
  lastDrive: number
  driveRun: number
  gripRun: number
  visited: number
  peak: number
  groups: number
}

const ROOT: State = {
  depth: 0,
  height: 0,
  lastDrive: -1,
  driveRun: 0,
  gripRun: 0,
  visited: 0,
  peak: 0,
  groups: 0,
}

/**
 * Counts and walks the same legal space as `space.ts`, in the same
 * lexicographic order, without enumerating it: the number of legal
 * completions of a prefix depends only on a small state, so it memoises.
 * That lets naming rank and unrank one complex in milliseconds instead of
 * building every legal complex first.
 */
class Ranker {
  private readonly from: number[]
  private readonly to: number[]
  private readonly drive: number[]
  private readonly ballistic: boolean[]
  private readonly highGrip: boolean[]
  private readonly groupBit: number[]
  private readonly index: Map<string, number>
  private readonly memo = new Map<string, number>()

  constructor(
    readonly vocabulary: readonly ComplexMovement[],
    private readonly length: number,
    private readonly target: NamedPeak
  ) {
    const drives = ['ballistic', 'press', 'squat', 'grind']
    const groupIndex = new Map(MOVEMENT_GROUPS.map((group, i) => [group, i]))
    this.from = vocabulary.map((m) => POSITION_HEIGHT[m.from])
    this.to = vocabulary.map((m) => POSITION_HEIGHT[m.to])
    this.drive = vocabulary.map((m) => drives.indexOf(m.drive))
    this.ballistic = vocabulary.map(isBallistic)
    this.highGrip = vocabulary.map((m) => m.gripCost === 3)
    this.groupBit = vocabulary.map((m) => 1 << groupIndex.get(m.group)!)
    this.index = new Map(vocabulary.map((m, i) => [m.id, i]))
  }

  indexOf(movement: ComplexMovement): number | undefined {
    return this.index.get(movement.id)
  }

  next(state: State, i: number): State | null {
    if (this.groupBit[i] & state.groups) return null
    const from = this.from[i]
    if (from > state.height || (from === 0 && state.height !== 0)) return null
    if (this.ballistic[i] && state.depth >= Math.ceil(this.length / 2)) return null
    const driveRun = this.drive[i] === state.lastDrive ? state.driveRun + 1 : 1
    if (driveRun > MAX_CONSECUTIVE_SAME_DRIVE) return null
    const gripRun = this.highGrip[i] ? state.gripRun + 1 : 0
    if (gripRun > MAX_CONSECUTIVE_HIGH_GRIP) return null
    const to = this.to[i]
    return {
      depth: state.depth + 1,
      height: to,
      lastDrive: this.drive[i],
      driveRun,
      gripRun,
      visited: to === 0 ? state.visited : state.visited | (1 << to),
      peak: Math.max(state.peak, to),
      groups: state.groups | this.groupBit[i],
    }
  }

  count(state: State): number {
    if (state.depth === this.length) {
      return popcount(state.visited) >= requiredPositions(this.length) &&
        PEAK_BY_HEIGHT[state.peak] === this.target
        ? 1
        : 0
    }
    const key = `${state.depth},${state.height},${state.lastDrive},${state.driveRun},${state.gripRun},${state.visited},${state.peak},${state.groups}`
    const cached = this.memo.get(key)
    if (cached !== undefined) return cached
    let total = 0
    for (let i = 0; i < this.vocabulary.length; i++) {
      const child = this.next(state, i)
      if (child) total += this.count(child)
    }
    this.memo.set(key, total)
    return total
  }

  total(): number {
    return this.count(ROOT)
  }

  /** Position of a legal sequence within this block, or null if it is not in it. */
  rank(sequence: Sequence): number | null {
    if (sequence.length !== this.length) return null
    let state: State = ROOT
    let rank = 0
    for (const movement of sequence) {
      const chosen = this.indexOf(movement)
      if (chosen === undefined) return null
      for (let i = 0; i < chosen; i++) {
        const child = this.next(state, i)
        if (child) rank += this.count(child)
      }
      const child = this.next(state, chosen)
      if (!child) return null
      state = child
    }
    return this.count(state) === 1 ? rank : null
  }

  unrank(position: number): Sequence {
    let state: State = ROOT
    let remaining = position
    const out: ComplexMovement[] = []
    while (state.depth < this.length) {
      let advanced = false
      for (let i = 0; i < this.vocabulary.length; i++) {
        const child = this.next(state, i)
        if (!child) continue
        const below = this.count(child)
        if (remaining < below) {
          out.push(this.vocabulary[i])
          state = child
          advanced = true
          break
        }
        remaining -= below
      }
      if (!advanced) throw new Error(`Position ${position} is outside this block.`)
    }
    return out
  }
}

function popcount(bits: number): number {
  let count = 0
  for (let b = bits; b; b &= b - 1) count++
  return count
}

const rankers = new Map<string, Ranker>()

export function rankerFor(bells: BellCount, length: number, peak: NamedPeak): Ranker {
  const key = `${bells}:${length}:${peak}`
  let ranker = rankers.get(key)
  if (!ranker) {
    ranker = new Ranker(vocabularyFor(bells), length, peak)
    rankers.set(key, ranker)
  }
  return ranker
}

export function peakName(sequence: Sequence): NamedPeak {
  const height = sequence.reduce((top, m) => Math.max(top, POSITION_HEIGHT[m.to]), 0)
  return PEAK_BY_HEIGHT[height]
}
