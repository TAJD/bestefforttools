import { describe, it, expect } from 'vitest'
import { generateWorkout } from '@/lib/workoutGenerator'
import type { WorkoutGenConfig } from '@/types/workouts'

const base: WorkoutGenConfig = {
  focus: 'total',
  type: 'emom',
  targetTime: 0,
  availableEquipment: ['Kettlebell', 'Body weight', 'Dumbbell'],
}

describe('EMOM generator', () => {
  it('produces a single-movement EMOM with the right number of rounds', () => {
    const w = generateWorkout({
      ...base,
      emomMode: 'single',
      emomIntervalMinutes: 1,
      emomTotalMinutes: 10,
    })
    expect(w.emom).toBeDefined()
    expect(w.emom!.mode).toBe('single')
    expect(w.rounds).toBe(10)
    expect(w.emom!.intervalSeconds).toBe(60)
    expect(w.movements).toHaveLength(1)
    expect(w.emom!.schedule).toHaveLength(10)
    // Every round is the same movement in single mode
    expect(w.emom!.schedule.every((r) => r.length === 1)).toBe(true)
  })

  it('produces alternating EMOM with two movements cycling A/B', () => {
    const w = generateWorkout({
      ...base,
      emomMode: 'alternating',
      emomIntervalMinutes: 1,
      emomTotalMinutes: 8,
    })
    expect(w.rounds).toBe(8)
    expect(w.movements).toHaveLength(2)
    expect(w.emom!.schedule).toHaveLength(8)
    const firstName = w.emom!.schedule[0][0].exercise.name
    const secondName = w.emom!.schedule[1][0].exercise.name
    expect(firstName).not.toBe(secondName)
    // Odd rounds match round 0, even rounds match round 1
    expect(w.emom!.schedule[2][0].exercise.name).toBe(firstName)
    expect(w.emom!.schedule[3][0].exercise.name).toBe(secondName)
  })

  it('produces combo EMOM with both movements in every round', () => {
    const w = generateWorkout({
      ...base,
      emomMode: 'combo',
      emomIntervalMinutes: 2,
      emomTotalMinutes: 10,
    })
    expect(w.rounds).toBe(5)
    expect(w.emom!.intervalSeconds).toBe(120)
    expect(w.emom!.schedule).toHaveLength(5)
    // Every round contains both movements
    expect(w.emom!.schedule.every((r) => r.length === 2)).toBe(true)
  })

  it('respects interval and total time', () => {
    const w = generateWorkout({
      ...base,
      emomMode: 'single',
      emomIntervalMinutes: 3,
      emomTotalMinutes: 15,
    })
    expect(w.rounds).toBe(5)
    expect(w.emom!.intervalSeconds).toBe(180)
    expect(w.estimatedTime).toBe(900)
  })

  it('defaults to sensible values when EMOM fields missing', () => {
    const w = generateWorkout({ ...base, type: 'emom' })
    expect(w.emom).toBeDefined()
    expect(w.emom!.mode).toBe('single')
    expect(w.emom!.intervalSeconds).toBe(60)
    expect(w.rounds).toBe(10)
  })
})
