import { describe, it, expect } from 'vitest'
import { generateWorkout } from './workoutGenerator'
import { EXERCISES } from './workoutConstants'
import { rngFromSeed } from './seededRng'
import type { Equipment, Exercise, WorkoutGenConfig, WorkoutType } from '@/types/workouts'

const HARD_TYPES: WorkoutType[] = ['couplet', 'triplet', 'emom']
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
          bannedNames: ['Burpees'],
          rng: rngFromSeed(seed),
        }
        const w = generateWorkout(config)
        expect(names(w)).not.toContain('Burpees')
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
        ex.name !== 'Burpees'
    )
    expect(upperBodyweight.length).toBeGreaterThanOrEqual(2)
    for (const seed of SEEDS) {
      const w = generateWorkout({
        focus: 'upper',
        availableEquipment: ['Body weight', 'Dumbbell'],
        type: 'couplet',
        targetTime: 600,
        intensityTier: 'light',
        bannedNames: ['Burpees', 'Band pull aparts', 'Bicep Curls', 'Rows', 'Roll outs'],
        rng: rngFromSeed(seed),
      })
      expect(w.movements.length).toBe(2)
      for (const m of w.movements) expect(m.exercise.type).toContain('upper')
    }
  })
})
