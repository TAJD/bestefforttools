import { describe, it, expect } from 'vitest'
import { buildMainShareSpec } from '@/lib/mainSharePayload'
import { hydrateFromUrl } from '@/lib/workoutGeneratorUrlHydration'
import { EXERCISES } from '@/lib/workoutConstants'
import type { GeneratedWorkout } from '@/types/workouts'

const byName = (name: string) => {
  const ex = EXERCISES.find((e) => e.name === name)
  if (!ex) throw new Error(`missing ${name}`)
  return ex
}

const [first, second] = EXERCISES
const workout: GeneratedWorkout = {
  movements: [
    { exercise: byName(first.name), units: 12 },
    { exercise: byName(second.name), units: 8 },
  ],
  rounds: 4,
  estimatedTime: 300,
}

const base = {
  workout,
  focus: 'total' as const,
  type: 'couplet' as const,
  targetTime: 5,
  equipment: [],
  emomMode: 'alternating' as const,
  emomInterval: 1,
  emomTotal: 10,
  seed: 'abc123',
}

const paramsOf = (link: string) => new URL(link).searchParams

describe('share link for an edited workout', () => {
  it('uses the seed while the workout is untouched', () => {
    const params = paramsOf(buildMainShareSpec(base).buildLink())
    expect(params.get('seed')).toBe('abc123')
    expect(params.get('w')).toBeNull()
  })

  it('encodes the exact movements once the workout has been edited', () => {
    const params = paramsOf(buildMainShareSpec({ ...base, edited: true }).buildLink())
    expect(params.get('seed')).toBeNull()
    const { fullWorkout } = hydrateFromUrl(params)
    expect(fullWorkout).not.toBeNull()
    expect(fullWorkout!.type).toBe('couplet')
    expect(fullWorkout!.workout.rounds).toBe(4)
    expect(fullWorkout!.workout.movements.map((m) => [m.exercise.name, m.units])).toEqual([
      [first.name, 12],
      [second.name, 8],
    ])
  })
})
