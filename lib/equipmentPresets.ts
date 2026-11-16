import type { Equipment } from '@/types/workouts'

export type EquipmentPresetId = 'bodyweight' | 'travel' | 'home' | 'gym' | 'all'

export interface EquipmentPreset {
  id: EquipmentPresetId
  label: string
  description: string
  equipment: Equipment[]
}

export const EQUIPMENT_PRESETS: EquipmentPreset[] = [
  {
    id: 'bodyweight',
    label: 'Bodyweight',
    description: 'No equipment needed',
    equipment: ['Body weight'],
  },
  {
    id: 'travel',
    label: 'Travel',
    description: 'Bands + bodyweight, hotel-room friendly',
    equipment: ['Body weight', 'Bands'],
  },
  {
    id: 'home',
    label: 'Home',
    description: 'Dumbbells, kettlebells, bands',
    equipment: ['Body weight', 'Dumbbell', 'Kettlebell', 'Bands', 'Roller', 'Medicine ball'],
  },
  {
    id: 'gym',
    label: 'Gym',
    description: 'Full commercial setup',
    equipment: [
      'Body weight',
      'Dumbbell',
      'Kettlebell',
      'Barbell',
      'Assault bike',
      'Rower',
      'Ski-erg',
      'Medicine ball',
      'Bands',
      'Sandbag',
      'Box',
    ],
  },
  {
    id: 'all',
    label: 'Everything',
    description: 'All available equipment',
    equipment: [
      'Body weight',
      'Dumbbell',
      'Kettlebell',
      'Barbell',
      'Assault bike',
      'Rower',
      'Ski-erg',
      'Medicine ball',
      'Roller',
      'Bands',
      'Sandbag',
      'Box',
    ],
  },
]

/** Match a selected equipment list to a preset, or null if it's a custom set. */
export function detectPreset(selected: Equipment[]): EquipmentPresetId | null {
  const sel = [...selected].sort().join('|')
  for (const preset of EQUIPMENT_PRESETS) {
    const key = [...preset.equipment].sort().join('|')
    if (key === sel) return preset.id
  }
  return null
}
