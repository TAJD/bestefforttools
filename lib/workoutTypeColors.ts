import type { WorkoutType } from '@/types/workouts'

/**
 * Signature accent hue for each workout type. Used for colour-coded
 * history chips, badges, and dividers across the app.
 *
 * These sit alongside the core brand palette (ink / bone / lime) and are
 * only ever shown as small accents — never as large surfaces.
 */
export const WORKOUT_TYPE_COLORS: Record<WorkoutType, { hex: string; name: string }> = {
  couplet: { hex: '#D4FF00', name: 'Lime' },
  triplet: { hex: '#FF6A5C', name: 'Coral' },
  totalreps: { hex: '#00C2FF', name: 'Cyan' },
  '21-15-9': { hex: '#FFB300', name: 'Amber' },
  emom: { hex: '#B388FF', name: 'Violet' },
}

export const HYROX_COLOR = { hex: '#00FF66', name: 'HYROX Green' }
export const DECK_COLOR = { hex: '#FF4D14', name: 'Safety Orange' }
