import type { FormatOptions, LadderShape, WorkoutType } from '@/types/workouts'

export const LADDER_SHAPES: LadderShape[] = ['up', 'down', 'pyramid']

export const LADDER_SHAPE_LABELS: Record<LadderShape, string> = {
  up: 'Climb',
  down: 'Descend',
  pyramid: 'Pyramid',
}

export function activeFormatOptions(type: WorkoutType, options?: FormatOptions): FormatOptions {
  if (type === 'ladder' && options?.ladderShape) return { ladderShape: options.ladderShape }
  if (type === 'deathby' && options?.deathByIncrement)
    return { deathByIncrement: options.deathByIncrement }
  if (type === 'everyx' && options?.everyXMinutes) return { everyXMinutes: options.everyXMinutes }
  return {}
}

export function formatOptionLabel(type: WorkoutType, options?: FormatOptions): string | null {
  const active = activeFormatOptions(type, options)
  if (active.ladderShape) return `Ladder: ${LADDER_SHAPE_LABELS[active.ladderShape].toLowerCase()}`
  if (active.deathByIncrement) return `Death by: +${active.deathByIncrement} each minute`
  if (active.everyXMinutes) return `Every ${active.everyXMinutes} min`
  return null
}
