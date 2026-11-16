import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Switch } from '@/components/ui/switch'
import { EQUIPMENT_PRESETS } from '@/lib/equipmentPresets'
import { rngFromSeed } from '@/lib/seededRng'
import { decodeSetup, encodeSetup } from '@/lib/setupLink'
import { EXERCISES } from '@/lib/workoutConstants'
import { generateWorkout } from '@/lib/workoutGenerator'
import type { Equipment, WorkoutType } from '@/types/workouts'

const TYPES: WorkoutType[] = ['couplet', 'triplet', 'totalreps', '21-15-9', 'emom']

const names = (equipment: Equipment[], type: WorkoutType, seed: string) =>
  generateWorkout({
    focus: 'lower',
    type,
    targetTime: type === 'totalreps' ? 100 : 900,
    availableEquipment: equipment,
    emomMode: 'alternating',
    emomIntervalMinutes: 1,
    emomTotalMinutes: 12,
    rng: rngFromSeed(seed),
  }).movements.map((m) => m.exercise.name)

describe('Box Jump needs a box (IV-409)', () => {
  it('is tagged with Box equipment', () => {
    expect(EXERCISES.find((e) => e.name === 'Box Jump')?.equipment).toBe('Box')
  })

  it('never appears in bodyweight-only workouts', () => {
    for (const type of TYPES) {
      for (let i = 0; i < 40; i++) {
        expect(names(['Body weight'], type, `bw${i}`)).not.toContain('Box Jump')
      }
    }
  })

  it('can appear once a box is selected', () => {
    const seen = Array.from({ length: 200 }, (_, i) =>
      names(['Body weight', 'Box'], 'triplet', `bx${i}`)
    ).flat()
    expect(seen).toContain('Box Jump')
  })

  it('is offered by the gym and everything presets only', () => {
    const withBox = EQUIPMENT_PRESETS.filter((p) => p.equipment.includes('Box')).map((p) => p.id)
    expect(withBox).toEqual(['gym', 'all'])
  })

  it('round-trips through a setup link', () => {
    const qs = encodeSetup({
      focus: 'lower',
      type: 'triplet',
      targetTime: 15,
      equipment: ['Body weight', 'Box'],
      emomMode: 'single',
      emomInterval: 60,
      emomTotal: 10,
    })
    expect(decodeSetup(new URLSearchParams(qs)).equipment).toEqual(['Body weight', 'Box'])
  })
})

describe('Switch tap target (IV-411)', () => {
  it('extends its 24px box to a 44px hit area', () => {
    render(<Switch aria-label="demo" />)
    const cls = screen.getByRole('switch').className
    expect(cls).toContain('h-6')
    expect(cls).toContain('w-11')
    expect(cls).toContain('before:absolute')
    expect(cls).toContain('before:-inset-y-2.5')
  })
})
