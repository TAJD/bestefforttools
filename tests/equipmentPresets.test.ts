import { describe, it, expect } from 'vitest'
import { EQUIPMENT_PRESETS, detectPreset } from '@/lib/equipmentPresets'

describe('equipmentPresets', () => {
  it('detects bodyweight preset', () => {
    expect(detectPreset(['Body weight'])).toBe('bodyweight')
  })

  it('detects home preset irrespective of order', () => {
    const home = EQUIPMENT_PRESETS.find((p) => p.id === 'home')
    expect(home).toBeDefined()
    const reversed = [...home!.equipment].reverse()
    expect(detectPreset(reversed)).toBe('home')
  })

  it('detects travel preset', () => {
    expect(detectPreset(['Body weight', 'Bands'])).toBe('travel')
  })

  it('returns null for a custom combination', () => {
    expect(detectPreset(['Body weight', 'Rower'])).toBeNull()
  })

  it('exposes presets with unique ids and non-empty equipment', () => {
    expect(EQUIPMENT_PRESETS.length).toBeGreaterThan(0)
    const ids = EQUIPMENT_PRESETS.map((p) => p.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const preset of EQUIPMENT_PRESETS) {
      expect(preset.equipment.length).toBeGreaterThan(0)
    }
  })
})
