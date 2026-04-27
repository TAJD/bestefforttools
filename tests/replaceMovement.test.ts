import { describe, it, expect } from 'vitest'
import { generateWorkout, replaceMovement } from '@/lib/workoutGenerator'
import { rngFromSeed } from '@/lib/seededRng'
import type { WorkoutGenConfig } from '@/types/workouts'

const baseConfig: WorkoutGenConfig = {
  focus: 'total',
  type: 'couplet',
  targetTime: 600,
  availableEquipment: ['Body weight', 'Dumbbell', 'Kettlebell'],
}

describe('replaceMovement', () => {
  it('returns null for emom (caller hides the control in that mode)', () => {
    const workout = generateWorkout({ ...baseConfig, type: 'emom', rng: rngFromSeed('aaa111') })
    const result = replaceMovement({ ...baseConfig, type: 'emom' }, workout.movements, 0)
    expect(result).toBeNull()
  })

  it('returns null for an out-of-bounds index', () => {
    const workout = generateWorkout({ ...baseConfig, rng: rngFromSeed('aaa111') })
    expect(replaceMovement(baseConfig, workout.movements, -1)).toBeNull()
    expect(replaceMovement(baseConfig, workout.movements, 99)).toBeNull()
  })

  it('returns a different exercise from the existing set', () => {
    const workout = generateWorkout({ ...baseConfig, rng: rngFromSeed('aaa111') })
    const before = workout.movements[0].exercise.name
    const others = new Set(workout.movements.map((m) => m.exercise.name))

    const replaced = replaceMovement(baseConfig, workout.movements, 0, rngFromSeed('rep001'))
    expect(replaced).not.toBeNull()
    expect(replaced!.exercise.name).not.toBe(before)
    expect(others.has(replaced!.exercise.name)).toBe(false)
  })

  it('keeps units at 21 for 21-15-9 type', () => {
    const cfg: WorkoutGenConfig = { ...baseConfig, type: '21-15-9' }
    const workout = generateWorkout({ ...cfg, rng: rngFromSeed('aaa111') })
    const replaced = replaceMovement(cfg, workout.movements, 0, rngFromSeed('rep001'))
    expect(replaced).not.toBeNull()
    expect(replaced!.units).toBe(21)
  })

  it('preserves the existing units for totalreps (rep-count contract)', () => {
    const cfg: WorkoutGenConfig = { ...baseConfig, type: 'totalreps', targetTime: 100 }
    const workout = generateWorkout({ ...cfg, rng: rngFromSeed('aaa111') })
    const originalUnits = workout.movements[0].units
    const replaced = replaceMovement(cfg, workout.movements, 0, rngFromSeed('rep001'))
    expect(replaced).not.toBeNull()
    expect(replaced!.units).toBe(originalUnits)
  })

  it('returns null when every eligible exercise is already used', async () => {
    const tightConfig: WorkoutGenConfig = {
      focus: 'lower',
      type: 'couplet',
      targetTime: 600,
      availableEquipment: ['Body weight'],
    }
    const { EXERCISES } = await import('@/lib/workoutConstants')
    const eligible = EXERCISES.filter(
      (ex) =>
        ex.type.includes('lower') &&
        (ex.equipment === 'Body weight' ||
          (Array.isArray(ex.equipment) && ex.equipment.includes('Body weight')))
    )
    const exhausted = eligible.map((ex) => ({ exercise: ex, units: 10 }))

    const result = replaceMovement(tightConfig, exhausted, 0, rngFromSeed('rep001'))
    expect(result).toBeNull()
  })
})
