import { describe, expect, it } from 'vitest'
import { decodeDeckSetup, encodeDeckSetup } from '@/lib/deckShareLink'
import { seedCannotReproduce } from '@/lib/mainSharePayload'
import { decodeSetup, encodeSetup } from '@/lib/setupLink'
import { EXERCISES } from '@/lib/workoutConstants'

describe('share links (IV-401, IV-406)', () => {
  it('flags workouts a bare seed cannot rebuild', () => {
    expect(seedCannotReproduce({})).toBe(false)
    expect(seedCannotReproduce({ favoriteNames: [], bannedNames: [], injuryFlags: [] })).toBe(false)
    expect(seedCannotReproduce({ bannedNames: ['Burpee'] })).toBe(true)
    expect(seedCannotReproduce({ favoriteNames: ['Burpee'] })).toBe(true)
    expect(seedCannotReproduce({ injuryFlags: ['knee'] })).toBe(true)
    expect(seedCannotReproduce({ overloadFactor: 0.025 })).toBe(true)
    expect(
      seedCannotReproduce({ lockedMovements: [undefined, { exercise: EXERCISES[0], units: 5 }] })
    ).toBe(true)
  })

  it('keeps an empty equipment list through a setup link', () => {
    const qs = encodeSetup({
      focus: 'total',
      type: 'couplet',
      targetTime: 10,
      equipment: [],
      emomMode: 'single',
      emomInterval: 1,
      emomTotal: 10,
    })
    expect(decodeSetup(new URLSearchParams(qs)).equipment).toEqual([])
  })

  it('round-trips deck exercise names that contain a pipe', () => {
    const exercises: [string, string, string, string] = [
      'Push | Pull',
      'Squats',
      '50% effort run',
      'Sit-ups',
    ]
    const decoded = decodeDeckSetup(new URLSearchParams(encodeDeckSetup({ exercises })))
    expect(decoded.exercises).toEqual(exercises)
  })

  it('still reads deck links made before names were escaped', () => {
    const decoded = decodeDeckSetup(new URLSearchParams('deck=Burpees|Squats|Lunges|Sit-ups'))
    expect(decoded.exercises).toEqual(['Burpees', 'Squats', 'Lunges', 'Sit-ups'])
  })
})
