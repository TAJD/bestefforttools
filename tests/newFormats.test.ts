import { describe, expect, it } from 'vitest'
import { buildMainShareSpec, encodeFullWorkout } from '@/lib/mainSharePayload'
import { rngFromSeed as createSeededRng } from '@/lib/seededRng'
import { decodeSetup, encodeSetup } from '@/lib/setupLink'
import { estimateSeconds, generateWorkout, replaceMovement } from '@/lib/workoutGenerator'
import { hydrateFromUrl } from '@/lib/workoutGeneratorUrlHydration'
import { movementAmount, schemeSummary, workoutHeading } from '@/lib/workoutScheme'
import type { Equipment, WorkoutGenConfig, WorkoutType } from '@/types/workouts'

const EQUIPMENT: Equipment[] = ['Body weight', 'Dumbbell', 'Kettlebell']
const EMOM = { emomMode: 'single', emomInterval: 60, emomTotal: 10 } as const
const SEEDS = Array.from({ length: 30 }, (_, i) => `fmt${i}`)

const config = (type: WorkoutType, minutes: number, seed: string): WorkoutGenConfig => ({
  focus: 'total',
  type,
  targetTime: minutes * 60,
  availableEquipment: EQUIPMENT,
  rng: createSeededRng(seed),
})

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)

describe('chipper', () => {
  it.each([8, 12, 20, 30])('builds one pass of 4-7 distinct movements near %i min', (minutes) => {
    for (const seed of SEEDS) {
      const w = generateWorkout(config('chipper', minutes, seed))
      const names = w.movements.map((m) => m.exercise.name)
      expect(w.rounds).toBe(1)
      expect(names.length).toBeGreaterThanOrEqual(4)
      expect(names.length).toBeLessThanOrEqual(7)
      expect(new Set(names).size).toBe(names.length)
      for (const m of w.movements) {
        expect(m.units % 5).toBe(0)
        expect(m.units).toBeGreaterThanOrEqual(5)
        expect(m.units).toBeLessThanOrEqual(100)
      }
      expect(w.estimatedTime).toBeGreaterThan(minutes * 60 * 0.6)
      expect(w.estimatedTime).toBeLessThan(minutes * 60 * 1.4)
    }
  })
})

describe('ladder', () => {
  it.each([8, 12, 20])('builds a monotonic or pyramid rung list near %i min', (minutes) => {
    for (const seed of SEEDS) {
      const w = generateWorkout(config('ladder', minutes, seed))
      expect(w.scheme?.kind).toBe('ladder')
      if (w.scheme?.kind !== 'ladder') return
      const { rungs } = w.scheme
      expect(w.movements).toHaveLength(2)
      expect(w.rounds).toBe(rungs.length)
      expect(rungs.length).toBeGreaterThanOrEqual(3)
      const peak = rungs.indexOf(Math.max(...rungs))
      rungs.forEach((r, i) => {
        if (i > 0 && i <= peak) expect(r).toBeGreaterThan(rungs[i - 1])
        if (i > peak) expect(r).toBeLessThan(rungs[i - 1])
      })
      const secondsPerRep = sum(w.movements.map((m) => m.exercise.timePerStandardMeasure))
      expect(w.estimatedTime).toBe(secondsPerRep * sum(rungs))
      expect(w.estimatedTime).toBeGreaterThan(minutes * 60 * 0.6)
      expect(w.estimatedTime).toBeLessThan(minutes * 60 * 1.4)
    }
  })

  it('produces all three shapes across seeds', () => {
    const shapes = new Set(
      SEEDS.map((seed) => {
        const w = generateWorkout(config('ladder', 12, seed))
        if (w.scheme?.kind !== 'ladder') return 'none'
        const { rungs } = w.scheme
        const peak = rungs.indexOf(Math.max(...rungs))
        return peak === 0 ? 'down' : peak === rungs.length - 1 ? 'up' : 'pyramid'
      })
    )
    expect(shapes).toEqual(new Set(['up', 'down', 'pyramid']))
  })
})

describe('death by', () => {
  it('picks one quick rep movement and estimates the minute it becomes impossible', () => {
    for (const seed of SEEDS) {
      const w = generateWorkout(config('deathby', 12, seed))
      expect(w.scheme?.kind).toBe('deathby')
      if (w.scheme?.kind !== 'deathby') return
      const [m] = w.movements
      expect(w.movements).toHaveLength(1)
      expect(m.exercise.modality).toBe('reps')
      const repSeconds = m.exercise.timePerStandardMeasure
      expect(w.rounds * w.scheme.increment * repSeconds).toBeLessThanOrEqual(60)
      expect((w.rounds + 1) * w.scheme.increment * repSeconds).toBeGreaterThan(60)
      expect(w.estimatedTime).toBe(w.rounds * 60)
    }
  })
})

describe('every x', () => {
  it.each([8, 12, 20, 30])('fits the task inside each interval for %i min', (minutes) => {
    for (const seed of SEEDS) {
      const w = generateWorkout(config('everyx', minutes, seed))
      expect(w.scheme?.kind).toBe('everyx')
      if (w.scheme?.kind !== 'everyx') return
      const { intervalSeconds } = w.scheme
      expect(intervalSeconds).toBeGreaterThanOrEqual(120)
      expect(intervalSeconds).toBeLessThanOrEqual(300)
      expect(w.rounds * intervalSeconds).toBeLessThanOrEqual(minutes * 60)
      expect(w.estimatedTime).toBe(w.rounds * intervalSeconds)
      const work = sum(w.movements.map((m) => m.units * m.exercise.timePerStandardMeasure))
      expect(work).toBeLessThanOrEqual(intervalSeconds * 0.8)
      expect(work).toBeGreaterThan(intervalSeconds * 0.25)
    }
  })
})

describe('shared plumbing', () => {
  const TYPES: WorkoutType[] = ['chipper', 'ladder', 'deathby', 'everyx']

  it.each(TYPES)('%s is deterministic for a seed', (type) => {
    expect(generateWorkout(config(type, 12, 'same'))).toEqual(
      generateWorkout(config(type, 12, 'same'))
    )
  })

  it.each(TYPES)('%s swaps a movement without changing the prescription', (type) => {
    const cfg = config(type, 12, 'swap')
    const w = generateWorkout(cfg)
    const next = replaceMovement(cfg, w.movements, 0, createSeededRng('swap2'))
    expect(next).not.toBeNull()
    expect(next!.units).toBe(w.movements[0].units)
    expect(next!.exercise.name).not.toBe(w.movements[0].exercise.name)
    const swapped = w.movements.map((m, i) => (i === 0 ? next! : m))
    expect(estimateSeconds(type, w, swapped)).toBeGreaterThan(0)
  })

  it.each(TYPES)('%s has a heading, a summary and survives an edited share link', (type) => {
    const w = generateWorkout(config(type, 12, 'share'))
    expect(workoutHeading(w, type, 12)).not.toMatch(/Rounds For Time/)
    expect(schemeSummary(w, type)).toBeTruthy()

    const encoded = encodeFullWorkout(w, type, 'total', 12)
    const hydrated = hydrateFromUrl(new URLSearchParams({ w: encoded }))
    expect(hydrated.fullWorkout?.type).toBe(type)
    expect(hydrated.fullWorkout?.workout.scheme).toEqual(w.scheme)
    expect(hydrated.fullWorkout?.workout.movements.map((m) => m.units)).toEqual(
      w.movements.map((m) => m.units)
    )
  })

  it.each(TYPES)('%s round-trips through a setup link', (type) => {
    const qs = encodeSetup({ focus: 'lower', type, targetTime: 20, equipment: EQUIPMENT, ...EMOM })
    expect(decodeSetup(new URLSearchParams(qs)).type).toBe(type)
  })

  it('shows per-minute and per-round amounts instead of a misleading rep count', () => {
    const ladder = generateWorkout(config('ladder', 12, 'amt'))
    const deathBy = generateWorkout(config('deathby', 12, 'amt'))
    expect(movementAmount(ladder, 'ladder', ladder.movements[0])).toBeNull()
    expect(movementAmount(deathBy, 'deathby', deathBy.movements[0])).toMatch(/^\+\d \/ min$/)
  })

  it('puts the scheme in shared text', () => {
    const w = generateWorkout(config('ladder', 12, 'text'))
    const spec = buildMainShareSpec({
      workout: w,
      type: 'ladder',
      focus: 'total',
      targetTime: 12,
      seed: 'text',
      equipment: EQUIPMENT,
      ...EMOM,
    })
    expect(spec.textFooter).toMatch(/Reps of each movement per round/)
  })
})
