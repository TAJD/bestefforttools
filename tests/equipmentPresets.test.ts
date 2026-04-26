import { describe, it, expect } from 'vitest'
import { EQUIPMENT_PRESETS, detectPreset } from '@/lib/equipmentPresets'

describe('equipmentPresets', () => {
  it('detects bodyweight preset', () => {
    expect(detectPreset(['Body weight'])).toBe('bodyweight')
  })

  it('detects home preset irrespective of order', () => {
    const home = [...EQUIPMENT_PRESETS[1].equipment].reverse()
    expect(detectPreset(home)).toBe('home')
  })

  it('returns null for a custom combination', () => {
    expect(detectPreset(['Body weight', 'Rower'])).toBeNull()
  })

  it('exposes four presets with non-empty equipment', () => {
    expect(EQUIPMENT_PRESETS).toHaveLength(4)
    for (const preset of EQUIPMENT_PRESETS) {
      expect(preset.equipment.length).toBeGreaterThan(0)
    }
  })
})
