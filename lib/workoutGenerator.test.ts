import { describe, it, expect } from 'vitest'
import { generateWorkout, replaceMovement } from './workoutGenerator'
import { EXERCISES } from './workoutConstants'
import { rngFromSeed } from './seededRng'
import { EQUIPMENT_PRESETS } from './equipmentPresets'
import type {
  Equipment,
  Exercise,
  InjuryFlag,
  IntensityTier,
  WorkoutGenConfig,
  WorkoutType,
} from '@/types/workouts'

const HARD_TYPES: WorkoutType[] = ['couplet', 'triplet', 'emom']
const ALL_TYPES: WorkoutType[] = ['couplet', 'triplet', 'totalreps', '21-15-9', 'emom']
const HOME: Equipment[] = EQUIPMENT_PRESETS.find((p) => p.id === 'home')!.equipment
const SEEDS = ['aaaaaa', 'bbbbbb', 'cccccc', 'dddddd', 'eeeeee', 'ffffff', 'zz9zz9', '123456']

function equipmentOk(ex: Exercise, available: Equipment[]): boolean {
  if (!ex.equipment) return false
  return Array.isArray(ex.equipment)
    ? ex.equipment.some((eq) => available.includes(eq))
    : available.includes(ex.equipment)
}

function names(w: { movements: { exercise: Exercise }[] }): string[] {
  return w.movements.map((m) => m.exercise.name)
}

describe('IV-329: hard constraints are never relaxed', () => {
  for (const type of HARD_TYPES) {
    for (const seed of SEEDS) {
      it(`${type} (${seed}): upper + Rower only never returns non-Rower movements`, () => {
        const config: WorkoutGenConfig = {
          focus: 'upper',
          availableEquipment: ['Rower'],
          type,
          targetTime: 600,
          rng: rngFromSeed(seed),
        }
        const w = generateWorkout(config)
        for (const m of w.movements) {
          expect(equipmentOk(m.exercise, config.availableEquipment)).toBe(true)
        }
        for (const round of w.emom?.schedule ?? []) {
          for (const m of round)
            expect(equipmentOk(m.exercise, config.availableEquipment)).toBe(true)
        }
      })

      it(`${type} (${seed}): upper + bodyweight + heavy + banned Burpees keeps bans and equipment`, () => {
        const config: WorkoutGenConfig = {
          focus: 'upper',
          availableEquipment: ['Body weight'],
          type,
          targetTime: 600,
          intensityTier: 'heavy',
          bannedNames: ['Burpee'],
          rng: rngFromSeed(seed),
        }
        const w = generateWorkout(config)
        expect(names(w)).not.toContain('Burpee')
        for (const m of w.movements) {
          expect(equipmentOk(m.exercise, config.availableEquipment)).toBe(true)
        }
      })
    }
  }

  it('never returns an injury-contraindicated movement even when the pool empties', () => {
    const shoulderTagged = EXERCISES.filter((ex) => ex.contraindications?.includes('shoulder'))
    const w = generateWorkout({
      focus: 'upper',
      availableEquipment: ['Body weight'],
      type: 'couplet',
      targetTime: 600,
      injuryFlags: ['shoulder'],
      rng: rngFromSeed('abcdef'),
    })
    for (const m of w.movements) {
      expect(shoulderTagged.map((e) => e.name)).not.toContain(m.exercise.name)
    }
  })

  it('returns no movements for EMOM when nothing matches instead of crashing', () => {
    const w = generateWorkout({
      focus: 'upper',
      availableEquipment: ['Rower'],
      type: 'emom',
      targetTime: 600,
      rng: rngFromSeed('aaaaaa'),
    })
    expect(w.movements).toEqual([])
    expect(w.emom?.schedule.flat() ?? []).toEqual([])
  })
})

describe('IV-329: soft constraints relax in order (tier, then focus)', () => {
  it('relaxes tier before focus: keeps upper-body movements when only the tier is unsatisfiable', () => {
    const upperBodyweight = EXERCISES.filter(
      (ex) =>
        ex.type.includes('upper') &&
        equipmentOk(ex, ['Body weight', 'Dumbbell']) &&
        ex.name !== 'Burpee'
    )
    expect(upperBodyweight.length).toBeGreaterThanOrEqual(2)
    for (const seed of SEEDS) {
      const w = generateWorkout({
        focus: 'upper',
        availableEquipment: ['Body weight', 'Dumbbell'],
        type: 'couplet',
        targetTime: 600,
        intensityTier: 'light',
        bannedNames: ['Burpee', 'Band pull apart', 'Bicep Curl', 'Row', 'Roll out'],
        rng: rngFromSeed(seed),
      })
      expect(w.movements.length).toBe(2)
      for (const m of w.movements) expect(m.exercise.type).toContain('upper')
    }
  })
})

const EXPECTED_CONTRAINDICATIONS: Record<InjuryFlag, string[]> = {
  knee: [
    'Squat',
    'Burpee',
    'Box Jump',
    'Wall Ball',
    'Lunge',
    'Goblet Squat',
    'Thruster',
    '8 count Body Builder',
    'Broad Jump',
    'Clean, Lunge and Press',
    'Goblet Squat Curl',
    'Goblet Squat Heartbeat',
    'Somersault Squat',
  ],
  back: [
    'Burpee',
    'Rower',
    'Kettlebell Swing',
    'Snatch',
    'Clean',
    'Roll out',
    'Row',
    'Deadlift',
    'Thruster',
    'Clean, Lunge and Press',
    'Medicine Ball Slam',
    'Push up, row, clean and press',
    '4 count flutter kick',
    'Somersault Squat',
  ],
  shoulder: [
    'Push-up',
    'Burpee',
    'Ski-erg',
    'Wall Ball',
    'Snatch',
    'Roll out',
    'Push Press',
    'Thruster',
    '8 count Body Builder',
    'Clean, Lunge and Press',
    'Medicine Ball Slam',
    'Push up, row, clean and press',
    'Goblet Squat Heartbeat',
  ],
  wrist: [
    'Push-up',
    'Burpee',
    'Snatch',
    'Clean',
    'Roll out',
    'Mountain climber',
    '8 count Body Builder',
    'Push up, row, clean and press',
    'Kick through',
    'Medicine Ball Slam',
  ],
  ankle: ['Box Jump', 'Wall Ball'],
}

describe('IV-330: exercise data carries tier and contraindication tags', () => {
  it('every exercise sets intensityTier and contraindications explicitly', () => {
    for (const ex of EXERCISES) {
      expect(ex.intensityTier, ex.name).toBeDefined()
      expect(ex.contraindications, ex.name).toBeDefined()
    }
  })

  for (const [flag, expected] of Object.entries(EXPECTED_CONTRAINDICATIONS)) {
    it(`the ${flag} flag excludes its contraindicated movements`, () => {
      const tagged = EXERCISES.filter((ex) => ex.contraindications?.includes(flag as InjuryFlag))
      expect(tagged.map((e) => e.name).sort()).toEqual([...expected].sort())
      for (const type of ALL_TYPES) {
        for (const seed of SEEDS) {
          const w = generateWorkout({
            focus: 'total',
            availableEquipment: HOME,
            type,
            targetTime: type === 'totalreps' ? 100 : 600,
            injuryFlags: [flag as InjuryFlag],
            rng: rngFromSeed(seed),
          })
          for (const n of names(w)) expect(expected).not.toContain(n)
        }
      }
    })
  }

  for (const tier of ['light', 'medium', 'heavy'] as IntensityTier[]) {
    for (const type of ALL_TYPES) {
      it(`${tier} tier yields a non-empty ${type} workout with the home preset`, () => {
        for (const seed of SEEDS) {
          const w = generateWorkout({
            focus: 'total',
            availableEquipment: HOME,
            type,
            targetTime: type === 'totalreps' ? 100 : 600,
            intensityTier: tier,
            rng: rngFromSeed(seed),
          })
          expect(w.movements.length).toBeGreaterThan(0)
        }
      })
    }
  }
})

describe('IV-336: pinned movements survive a 21-15-9 re-roll', () => {
  it('keeps a pin at index 2 across many seeds', () => {
    const thrusters = EXERCISES.find((e) => e.name === 'Thruster')!
    const pinned = { exercise: thrusters, units: 21 }
    for (let i = 0; i < 200; i++) {
      const w = generateWorkout({
        focus: 'total',
        availableEquipment: HOME,
        type: '21-15-9',
        targetTime: 600,
        lockedMovements: [undefined, undefined, pinned],
        rng: rngFromSeed(`s${String(i).padStart(5, '0')}`),
      })
      expect(w.movements.length).toBeGreaterThanOrEqual(3)
      expect(w.movements[2]).toEqual(pinned)
    }
  })
})

describe('IV-337: total-reps workouts sum exactly to the target', () => {
  it('sums to target with and without overload, never with 0-rep rows', () => {
    const presets = EQUIPMENT_PRESETS.map((p) => p.equipment)
    for (const equipment of presets) {
      for (const target of [1, 2, 3, 4, 50, 80, 100, 120]) {
        for (const overloadFactor of [0, 0.025, 0.1]) {
          for (const seed of SEEDS) {
            const w = generateWorkout({
              focus: 'total',
              availableEquipment: equipment,
              type: 'totalreps',
              targetTime: target,
              overloadFactor,
              rng: rngFromSeed(seed),
            })
            if (w.movements.length === 0) continue
            const sum = w.movements.reduce((a, m) => a + m.units, 0)
            expect(sum, `${target} ${overloadFactor} ${seed}`).toBe(target)
            expect(w.movements.length).toBeLessThanOrEqual(target)
            for (const m of w.movements) expect(m.units).toBeGreaterThan(0)
          }
        }
      }
    }
  })
})

describe('IV-347: generator off-by-ones', () => {
  it('replacement unit rolls can reach maxUnits', () => {
    const current = [
      { exercise: EXERCISES.find((e) => e.name === 'Push-up')!, units: 10 },
      { exercise: EXERCISES.find((e) => e.name === 'Squat')!, units: 10 },
    ]
    const next = replaceMovement(
      { focus: 'total', type: 'couplet', targetTime: 600, availableEquipment: HOME },
      current,
      0,
      () => 0.999999
    )
    expect(next).not.toBeNull()
    expect(next!.units).toBe(next!.exercise.maxUnits ?? 20)
  })

  it('EMOM reports rounds x interval as its duration', () => {
    const w = generateWorkout({
      focus: 'total',
      availableEquipment: HOME,
      type: 'emom',
      targetTime: 600,
      emomIntervalMinutes: 3,
      emomTotalMinutes: 10,
      rng: rngFromSeed('abcdef'),
    })
    expect(w.rounds).toBe(3)
    expect(w.emom!.totalMinutes).toBe(9)
    expect(w.estimatedTime).toBe(540)
  })
})
