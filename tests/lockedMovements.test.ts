import { describe, it, expect } from 'vitest'
import { generateWorkout } from '@/lib/workoutGenerator'
import { rngFromSeed } from '@/lib/seededRng'
import type { WorkoutGenConfig, WorkoutMovement } from '@/types/workouts'

const baseConfig: WorkoutGenConfig = {
  focus: 'total',
  type: 'couplet',
  targetTime: 600,
  availableEquipment: ['Body weight', 'Dumbbell', 'Kettlebell'],
}

function pinFromGenerated(
  config: WorkoutGenConfig,
  index: number
): { pinned: WorkoutMovement; movements: WorkoutMovement[] } {
  const w = generateWorkout({ ...config, rng: rngFromSeed('aa1111') })
  return { pinned: w.movements[index], movements: w.movements }
}

describe('generateWorkout — lockedMovements', () => {
  it('preserves a locked couplet movement at its index across regen', () => {
    const { pinned } = pinFromGenerated(baseConfig, 0)
    const next = generateWorkout({
      ...baseConfig,
      rng: rngFromSeed('bb2222'),
      lockedMovements: [pinned, undefined],
    })
    expect(next.movements[0].exercise.name).toBe(pinned.exercise.name)
    expect(next.movements[0].units).toBe(pinned.units)
  })

  it('does not pick the locked exercise into another slot (no duplicates)', () => {
    const { pinned } = pinFromGenerated({ ...baseConfig, type: 'triplet' }, 0)
    for (let i = 0; i < 10; i++) {
      const next = generateWorkout({
        ...baseConfig,
        type: 'triplet',
        rng: rngFromSeed(`seed${i}`),
        lockedMovements: [pinned, undefined, undefined],
      })
      const otherNames = next.movements.slice(1).map((m) => m.exercise.name)
      expect(otherNames).not.toContain(pinned.exercise.name)
    }
  })

  it('locks at non-zero indices (sparse array)', () => {
    const { pinned } = pinFromGenerated({ ...baseConfig, type: 'triplet' }, 1)
    const next = generateWorkout({
      ...baseConfig,
      type: 'triplet',
      rng: rngFromSeed('cc3333'),
      lockedMovements: [undefined, pinned, undefined],
    })
    expect(next.movements[1].exercise.name).toBe(pinned.exercise.name)
    expect(next.movements[1].units).toBe(pinned.units)
  })

  it('preserves locked movement for 21-15-9 with units = 21', () => {
    const cfg: WorkoutGenConfig = { ...baseConfig, type: '21-15-9' }
    const { pinned } = pinFromGenerated(cfg, 0)
    expect(pinned.units).toBe(21)
    const next = generateWorkout({
      ...cfg,
      rng: rngFromSeed('dd4444'),
      lockedMovements: [pinned, undefined],
    })
    expect(next.movements[0].exercise.name).toBe(pinned.exercise.name)
    expect(next.movements[0].units).toBe(21)
  })

  it('ignores lockedMovements for totalreps (rep redistribution incompatible)', () => {
    const cfg: WorkoutGenConfig = { ...baseConfig, type: 'totalreps', targetTime: 100 }
    const w1 = generateWorkout({
      ...cfg,
      rng: rngFromSeed('ee5555'),
      // construct a fake lock that, if honored, would force this exact name
      lockedMovements: [{ exercise: { name: '__definitely_not_real__' } as never, units: 50 }],
    })
    expect(w1.movements.every((m) => m.exercise.name !== '__definitely_not_real__')).toBe(true)
  })
})
