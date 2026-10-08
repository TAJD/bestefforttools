import { describe, it, expect } from 'vitest'
import { generateComplex, isLegalSequence, ComplexConstraintError } from './solver'
import { COMPLEX_MOVEMENTS } from './movements'
import { rngFromSeed } from '@/lib/seededRng'
import type { ComplexGenConfig, ComplexMovement, GeneratedComplex } from '@/types/kettlebellComplex'

const byId = (id: string): ComplexMovement => {
  const movement = COMPLEX_MOVEMENTS.find((m) => m.id === id)
  if (!movement) throw new Error(`no such movement: ${id}`)
  return movement
}

const HEIGHT: Record<string, number> = { ground: 0, hang: 1, rack: 2, overhead: 3 }

const base: ComplexGenConfig = {
  bells: 'single',
  length: 4,
  baseReps: 5,
  repScheme: 'descending',
}

const positionsOf = (c: GeneratedComplex) => c.trail.map((point) => point.position)

const seeds = Array.from({ length: 200 }, (_, i) => `seed${i}`)

const generateAcross = (config: Partial<ComplexGenConfig> = {}) =>
  seeds.map((seed) => generateComplex({ ...base, ...config, rng: rngFromSeed(seed) }))

describe('generateComplex', () => {
  it('is deterministic for a given seed', () => {
    const a = generateComplex({ ...base, rng: rngFromSeed('abc123') })
    const b = generateComplex({ ...base, rng: rngFromSeed('abc123') })
    expect(a).toEqual(b)
  })

  it('produces different complexes for different seeds', () => {
    const names = new Set(generateAcross().map((c) => c.steps.map((s) => s.movement.id).join('>')))
    expect(names.size).toBeGreaterThan(5)
  })

  describe.each([2, 3, 4, 5])('at length %i', (length) => {
    const complexes = generateAcross({ length })

    it('returns the requested number of movements', () => {
      complexes.forEach((c) => expect(c.steps).toHaveLength(length))
    })

    it('starts from the ground', () => {
      complexes.forEach((c) => expect(c.steps[0].movement.from).toBe('ground'))
    })

    it('never asks the athlete to raise the bell without a movement that does it', () => {
      complexes.forEach((c) => {
        c.steps.slice(1).forEach((step, i) => {
          const finished = c.steps[i].movement.to
          expect(HEIGHT[step.movement.from]).toBeLessThanOrEqual(HEIGHT[finished])
        })
      })
    })

    it('names the lowering whenever a movement starts below where the last one finished', () => {
      complexes.forEach((c) => {
        c.steps.forEach((step, i) => {
          const finished = i === 0 ? 'ground' : c.steps[i - 1].movement.to
          expect(step.descendTo).toBe(step.movement.from === finished ? null : step.movement.from)
        })
      })
    })

    it('walks the trail through every lowering rather than jumping over it', () => {
      complexes.forEach((c) => {
        const walked: string[] = ['ground']
        c.steps.forEach((step) => {
          if (step.descendTo) walked.push(step.descendTo)
          walked.push(step.movement.to)
        })
        walked.push('ground')
        expect(positionsOf(c)).toEqual(walked)
      })
    })

    it('tags each trail point with the step it finishes, and lowerings with none', () => {
      complexes.forEach((c) => {
        const expected: (number | null)[] = [null]
        c.steps.forEach((step, i) => {
          if (step.descendTo) expected.push(null)
          expected.push(i)
        })
        expected.push(null)
        expect(c.trail.map((point) => point.stepIndex)).toEqual(expected)
        c.trail.forEach((point) => {
          if (point.stepIndex !== null) {
            expect(point.position).toBe(c.steps[point.stepIndex].movement.to)
          }
        })
      })
    })

    it('never repeats a movement', () => {
      complexes.forEach((c) => {
        const ids = c.steps.map((s) => s.movement.id)
        expect(new Set(ids).size).toBe(ids.length)
      })
    })

    it('never puts the bell back on the ground mid-complex', () => {
      complexes.forEach((c) => {
        positionsOf(c)
          .slice(1, -1)
          .forEach((position) => expect(position).not.toBe('ground'))
      })
    })

    it('returns the bell to the ground at the end', () => {
      complexes.forEach((c) => {
        expect(c.trail[0].position).toBe('ground')
        expect(c.trail[c.trail.length - 1].position).toBe('ground')
      })
    })

    it('visits at least two distinct positions', () => {
      complexes.forEach((c) => {
        const visited = new Set(positionsOf(c).filter((p) => p !== 'ground'))
        expect(visited.size).toBeGreaterThanOrEqual(length === 2 ? 1 : 2)
      })
    })

    it('confines ballistics to the first half', () => {
      const half = Math.ceil(length / 2)
      complexes.forEach((c) => {
        c.steps.forEach((step, i) => {
          if (step.movement.drive === 'ballistic') expect(i).toBeLessThan(half)
        })
      })
    })

    it('never stacks more than two consecutive ballistics', () => {
      complexes.forEach((c) => {
        let run = 0
        c.steps.forEach((step) => {
          run = step.movement.drive === 'ballistic' ? run + 1 : 0
          expect(run).toBeLessThanOrEqual(2)
        })
      })
    })

    it('never stacks more than two consecutive movements of the same drive', () => {
      complexes.forEach((c) => {
        let run = 0
        c.steps.forEach((step, i) => {
          run = i > 0 && c.steps[i - 1].movement.drive === step.movement.drive ? run + 1 : 1
          expect(run).toBeLessThanOrEqual(2)
        })
      })
    })

    it('never stacks more than two consecutive high-grip movements', () => {
      complexes.forEach((c) => {
        let run = 0
        c.steps.forEach((step) => {
          run = step.movement.gripCost === 3 ? run + 1 : 0
          expect(run).toBeLessThanOrEqual(2)
        })
      })
    })

    it('includes at most one hold', () => {
      complexes.forEach((c) => {
        expect(c.steps.filter((s) => s.movement.isHold).length).toBeLessThanOrEqual(1)
      })
    })
  })

  describe('drive-pattern counting', () => {
    it('rejects swing > clean > snatch: three names, one hip drive three times', () => {
      const sequence = [byId('deadlift'), byId('swing'), byId('swing-clean'), byId('swing-snatch')]
      expect(sequence.filter((m) => m.drive === 'ballistic')).toHaveLength(3)
      expect(isLegalSequence(sequence)).toBe(false)
    })

    it('rejects a third consecutive ballistic even where the first half allows it', () => {
      const sequence = [
        byId('vertical-clean'),
        byId('swing'),
        byId('high-pull'),
        byId('sldl'),
        byId('bent-row'),
      ]
      expect(sequence.slice(0, 3).every((m) => m.drive === 'ballistic')).toBe(true)
      expect(isLegalSequence(sequence)).toBe(false)
      expect(isLegalSequence([sequence[0], sequence[1], byId('sldl'), byId('bent-row')])).toBe(true)
    })

    it('rejects a press ladder: strict press > push press > jerk is one shoulder drive three times', () => {
      const ladder = [
        byId('vertical-clean'),
        byId('strict-press'),
        byId('push-press'),
        byId('jerk'),
      ]
      expect(ladder.slice(1).every((m) => m.drive === 'press')).toBe(true)
      expect(isLegalSequence(ladder)).toBe(false)
      expect(isLegalSequence(ladder.slice(0, 3))).toBe(true)
    })

    it('rejects three squat-drive movements in a row', () => {
      const squats = [
        byId('vertical-clean'),
        byId('front-squat'),
        byId('thruster'),
        byId('overhead-squat'),
      ]
      expect(squats.slice(1).every((m) => m.drive === 'squat')).toBe(true)
      expect(isLegalSequence(squats)).toBe(false)
    })

    it('accepts a complex that spreads the load across drive patterns', () => {
      const sequence = [
        byId('vertical-clean'),
        byId('front-squat'),
        byId('strict-press'),
        byId('overhead-lunge'),
      ]
      expect(new Set(sequence.map((m) => m.drive)).size).toBe(3)
      expect(isLegalSequence(sequence)).toBe(true)
    })

    it('reports distinct drive patterns rather than movement count', () => {
      const complex = generateComplex({
        ...base,
        length: 4,
        rng: rngFromSeed('drive1'),
      })
      const distinct = new Set(complex.steps.map((s) => s.movement.drive))
      expect(complex.metrics.drivePatterns).toEqual([...distinct])
    })
  })

  describe('doubles', () => {
    const doubles = generateAcross({ bells: 'double', length: 5 })

    it('excludes single-only movements', () => {
      doubles.forEach((c) => {
        c.steps.forEach((step) => expect(step.movement.doublesCompatible).toBe(true))
      })
      expect(doubles.some((c) => c.steps.some((s) => s.movement.id === 'windmill'))).toBe(false)
      expect(doubles.some((c) => c.steps.some((s) => s.movement.id === 'halo'))).toBe(false)
    })

    it('applies the doubles name override', () => {
      const withLunge = doubles.find((c) => c.steps.some((s) => s.movement.id === 'suitcase-lunge'))
      expect(withLunge).toBeDefined()
      const step = withLunge!.steps.find((s) => s.movement.id === 'suitcase-lunge')!
      expect(step.displayName).toBe('Double suitcase lunge')
    })

    it('keeps the single-bell name when there is no override', () => {
      const single = generateComplex({ ...base, rng: rngFromSeed('name1') })
      single.steps.forEach((step) => expect(step.displayName).toBe(step.movement.name))
    })
  })

  describe('rep schemes', () => {
    it('descends from the base reps', () => {
      const c = generateComplex({ ...base, repScheme: 'descending', baseReps: 5, length: 4 })
      const reps = c.steps.filter((s) => s.unit === 'reps').map((s) => s.amount)
      expect(reps).toEqual([...reps].sort((a, b) => b - a))
      expect(reps[0]).toBe(5)
    })

    it('ascends from the base reps', () => {
      const c = generateComplex({ ...base, repScheme: 'ascending', baseReps: 3, length: 4 })
      const reps = c.steps.filter((s) => s.unit === 'reps').map((s) => s.amount)
      expect(reps).toEqual([...reps].sort((a, b) => a - b))
      expect(reps[0]).toBe(3)
    })

    it('keeps every movement at the base reps when flat', () => {
      const c = generateComplex({ ...base, repScheme: 'flat', baseReps: 6, length: 5 })
      c.steps.filter((s) => s.unit === 'reps').forEach((step) => expect(step.amount).toBe(6))
    })

    it('never prescribes fewer than one rep', () => {
      generateAcross({ repScheme: 'descending', baseReps: 2, length: 5 }).forEach((c) => {
        c.steps.forEach((step) => expect(step.amount).toBeGreaterThanOrEqual(1))
      })
    })

    it('prescribes holds in seconds', () => {
      const withHold = generateAcross().find((c) => c.steps.some((s) => s.movement.isHold))
      expect(withHold).toBeDefined()
      const hold = withHold!.steps.find((s) => s.movement.isHold)!
      expect(hold.unit).toBe('seconds')
      expect(hold.amount).toBeGreaterThanOrEqual(10)
    })
  })

  describe('exclusions', () => {
    it('honours the overhead exclusion', () => {
      generateAcross({ exclude: ['overhead'] }).forEach((c) => {
        positionsOf(c).forEach((position) => expect(position).not.toBe('overhead'))
      })
    })

    it('honours the ballistic-loop exclusion, keeping the cleans that lift the bell', () => {
      generateAcross({ exclude: ['ballistic-loop'], length: 5 }).forEach((c) => {
        c.steps.forEach((step) => {
          expect(['swing', 'high-pull']).not.toContain(step.movement.id)
        })
      })
    })

    it('refuses rather than pretends when all ballistics are excluded', () => {
      expect(() => generateComplex({ ...base, exclude: ['ballistic'] })).toThrow(
        ComplexConstraintError
      )
    })

    it('honours the high-grip exclusion', () => {
      generateAcross({ exclude: ['high-grip'] }).forEach((c) => {
        c.steps.forEach((step) => expect(step.movement.gripCost).toBeLessThan(3))
      })
    })

    it('honours the lunge exclusion', () => {
      generateAcross({ exclude: ['lunge'] }).forEach((c) => {
        c.steps.forEach((step) => expect(step.movement.action).not.toBe('lunge'))
      })
    })

    it('honours banned movement ids', () => {
      generateAcross({ bannedIds: ['swing', 'clean'] }).forEach((c) => {
        c.steps.forEach((step) => expect(['swing', 'clean']).not.toContain(step.movement.id))
      })
    })
  })

  describe('failure behaviour', () => {
    it('says so plainly when no legal path exists', () => {
      expect(() =>
        generateComplex({ ...base, length: 5, exclude: ['overhead', 'ballistic'] })
      ).toThrow(ComplexConstraintError)
    })

    it('does not silently relax a rule to produce output', () => {
      let thrown: unknown
      try {
        generateComplex({ ...base, exclude: ['overhead', 'ballistic', 'high-grip', 'lunge'] })
      } catch (error) {
        thrown = error
      }
      expect(thrown).toBeInstanceOf(ComplexConstraintError)
      expect((thrown as Error).message).toMatch(/no complex/i)
    })

    it('rejects a length outside 2-5', () => {
      expect(() => generateComplex({ ...base, length: 1 })).toThrow(ComplexConstraintError)
      expect(() => generateComplex({ ...base, length: 6 })).toThrow(ComplexConstraintError)
    })

    it('blames the length, not the exclusions, when the length is not a whole number', () => {
      expect(() => generateComplex({ ...base, length: NaN })).toThrow(/movements/i)
      expect(() => generateComplex({ ...base, length: 3.5 })).toThrow(ComplexConstraintError)
    })

    it('rejects a base rep count below one', () => {
      expect(() => generateComplex({ ...base, baseReps: 0 })).toThrow(ComplexConstraintError)
    })
  })

  describe('metrics and warnings', () => {
    it('sums relative load from reps and per-rep cost', () => {
      const c = generateComplex({ ...base, rng: rngFromSeed('load1') })
      const expected = c.steps.reduce(
        (total, step) => total + step.amount * step.movement.relativeCostPerUnit,
        0
      )
      expect(c.metrics.relativeLoad).toBeCloseTo(Math.round(expected * 10) / 10, 5)
    })

    it('reports the highest position the bell reaches', () => {
      generateAcross().forEach((c) => {
        const highest = Math.max(...positionsOf(c).map((position) => HEIGHT[position]))
        expect(HEIGHT[c.metrics.peak]).toBe(highest)
      })
    })

    it('warns when two or more ballistics land, naming the shared hip drive', () => {
      const withBallistics = generateAcross({ length: 5 }).find(
        (c) => c.metrics.ballisticCount >= 2
      )
      expect(withBallistics).toBeDefined()
      expect(withBallistics!.warnings.join(' ')).toMatch(/hip drive/i)
    })

    it('does not warn about a single ballistic', () => {
      const single = generateAcross().find((c) => c.metrics.ballisticCount === 1)
      expect(single).toBeDefined()
      expect(single!.warnings.join(' ')).not.toMatch(/hip drive/i)
    })

    it('names every complex', () => {
      generateAcross().forEach((c) => expect(c.name.length).toBeGreaterThan(0))
    })
  })
})

describe('the legal space', () => {
  const legalSequencesOfLength = (length: number): ComplexMovement[][] => {
    const found: ComplexMovement[][] = []
    const walk = (path: ComplexMovement[]) => {
      if (path.length === length) {
        if (isLegalSequence(path)) found.push([...path])
        return
      }
      for (const candidate of COMPLEX_MOVEMENTS) {
        if (path.includes(candidate)) continue
        path.push(candidate)
        walk(path)
        path.pop()
      }
    }
    walk([])
    return found
  }

  it('can reach every movement in the vocabulary at the shortest length', () => {
    const reachable = new Set(legalSequencesOfLength(3).flatMap((s) => s.map((m) => m.id)))
    const unreachable = COMPLEX_MOVEMENTS.filter((m) => !reachable.has(m.id)).map((m) => m.id)
    expect(unreachable).toEqual([])
  })
})

describe('grip index', () => {
  it('sums repEquivalent times gripCost, converting hold seconds to rep-equivalents at 5s/rep', () => {
    const c = generateAcross({ length: 3 }).find((candidate) =>
      candidate.steps.some((s) => s.movement.isHold)
    )
    expect(c).toBeDefined()
    const expected = c!.steps.reduce(
      (total, s) => total + (s.unit === 'seconds' ? s.amount / 5 : s.amount) * s.movement.gripCost,
      0
    )
    expect(c!.metrics.gripIndex).toBe(Math.round(expected))
  })
})

describe('hold duration', () => {
  const holdIndexOf = (c: ReturnType<typeof generateComplex>) =>
    c.steps.findIndex((s) => s.movement.isHold)

  it('prescribes hold seconds as reps times 5 when that exceeds the 10-second floor', () => {
    const c = generateAcross({ length: 3 }).find((candidate) => {
      const i = holdIndexOf(candidate)
      return i >= 0 && (base.baseReps - i) * 5 > 10
    })
    expect(c).toBeDefined()
    const holdIndex = holdIndexOf(c!)
    expect(c!.steps[holdIndex].amount).toBe((base.baseReps - holdIndex) * 5)
  })

  it('floors hold seconds at 10 when reps times 5 would fall below it', () => {
    const c = generateAcross({ length: 5 }).find((candidate) => {
      const i = holdIndexOf(candidate)
      return i >= 0 && Math.max(1, base.baseReps - i) * 5 < 10
    })
    expect(c).toBeDefined()
    expect(c!.steps[holdIndexOf(c!)].amount).toBe(10)
  })
})

describe('high-skill warning', () => {
  it('warns about technique degrading when a technicalDemand 3 movement is present', () => {
    const withHighSkill = generateAcross({ length: 5 }).find((c) =>
      c.steps.some((step) => step.movement.technicalDemand === 3)
    )
    expect(withHighSkill).toBeDefined()
    expect(withHighSkill!.warnings.join(' ')).toMatch(/technique degrades before strength does/i)
  })

  it('does not warn about technique when no movement reaches technicalDemand 3', () => {
    const withoutHighSkill = generateAcross({ length: 5 }).find(
      (c) => !c.steps.some((step) => step.movement.technicalDemand === 3)
    )
    expect(withoutHighSkill).toBeDefined()
    expect(withoutHighSkill!.warnings.join(' ')).not.toMatch(
      /technique degrades before strength does/i
    )
  })

  it('always includes the weakest-link warning', () => {
    generateAcross().forEach((c) => {
      expect(c.warnings.join(' ')).toMatch(/capped by the weakest link/i)
    })
  })
})

describe('sampling', () => {
  it('only draws complexes built from the movements left after exclusions', () => {
    const rng = rngFromSeed('excluded')
    for (let i = 0; i < 200; i++) {
      const complex = generateComplex({
        bells: 'single',
        length: 5,
        baseReps: 5,
        repScheme: 'flat',
        exclude: ['overhead'],
        rng,
      })
      complex.steps.forEach((step) => expect(step.movement.to).not.toBe('overhead'))
    }
  })
})
