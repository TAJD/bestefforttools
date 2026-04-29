import type { WorkoutFocus } from '@/types/workouts'

export interface BookendItem {
  name: string
  /** Either reps or seconds — `unit` clarifies which. */
  amount: number
  unit: 'reps' | 's' | 'each-side'
}

export interface BookendBlock {
  items: BookendItem[]
  estimatedSeconds: number
}

const WARMUP_TOTAL: Record<WorkoutFocus, BookendItem[]> = {
  total: [
    { name: 'Easy bike or row', amount: 120, unit: 's' },
    { name: 'World’s greatest stretch', amount: 5, unit: 'each-side' },
    { name: 'Air squats', amount: 15, unit: 'reps' },
    { name: 'Push-ups', amount: 10, unit: 'reps' },
    { name: 'Banded shoulder pass-throughs', amount: 10, unit: 'reps' },
  ],
  lower: [
    { name: 'Easy bike or row', amount: 120, unit: 's' },
    { name: 'Hip openers', amount: 8, unit: 'each-side' },
    { name: 'Bodyweight squats', amount: 15, unit: 'reps' },
    { name: 'Walking lunges', amount: 10, unit: 'each-side' },
    { name: 'Glute bridges', amount: 12, unit: 'reps' },
  ],
  upper: [
    { name: 'Arm circles forward + back', amount: 20, unit: 'reps' },
    { name: 'Banded shoulder pass-throughs', amount: 10, unit: 'reps' },
    { name: 'Push-ups', amount: 10, unit: 'reps' },
    { name: 'Scapular pulls', amount: 8, unit: 'reps' },
    { name: 'Inchworms', amount: 6, unit: 'reps' },
  ],
}

const COOLDOWN: BookendItem[] = [
  { name: 'Easy walk or row', amount: 90, unit: 's' },
  { name: 'Standing forward fold', amount: 30, unit: 's' },
  { name: 'Couch stretch', amount: 30, unit: 'each-side' },
  { name: 'Pigeon pose', amount: 30, unit: 'each-side' },
  { name: 'Cat-cow', amount: 8, unit: 'reps' },
]

function estimateSeconds(items: BookendItem[]): number {
  return items.reduce((total, item) => {
    if (item.unit === 's') return total + item.amount
    if (item.unit === 'reps') return total + item.amount * 2
    // each-side: assume each rep is ~2 seconds and we do both sides
    return total + item.amount * 4
  }, 0)
}

export function getWarmup(focus: WorkoutFocus): BookendBlock {
  const items = WARMUP_TOTAL[focus] ?? WARMUP_TOTAL.total
  return { items, estimatedSeconds: estimateSeconds(items) }
}

export function getCooldown(): BookendBlock {
  return { items: COOLDOWN, estimatedSeconds: estimateSeconds(COOLDOWN) }
}

export function formatBookendItem(item: BookendItem): string {
  if (item.unit === 's') return `${item.amount}s ${item.name}`
  if (item.unit === 'each-side') return `${item.amount}/side ${item.name}`
  return `${item.amount} ${item.name}`
}
