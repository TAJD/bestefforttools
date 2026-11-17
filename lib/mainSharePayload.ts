import { encodeSetup } from '@/lib/setupLink'
import type { ShareRow, ShareSpec } from '@/lib/sharePayload'
import { WORKOUT_CONFIG, EXERCISE_LIST_VERSION } from '@/lib/workoutConstants'
import { movementAmount, schemeSummary } from '@/lib/workoutScheme'
import type {
  EmomMode,
  Equipment,
  FormatOptions,
  GeneratedWorkout,
  WorkoutFocus,
  WorkoutGenConfig,
  WorkoutType,
} from '@/types/workouts'

export interface MainShareInputs {
  workout: GeneratedWorkout
  focus: WorkoutFocus
  type: WorkoutType
  targetTime: number
  equipment: Equipment[]
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
  formatOptions?: FormatOptions
  seed: string | null
  edited?: boolean
}

export function seedCannotReproduce(config: Partial<WorkoutGenConfig>): boolean {
  return Boolean(
    config.lockedMovements?.some(Boolean) ||
    config.favoriteNames?.length ||
    config.bannedNames?.length ||
    config.injuryFlags?.length ||
    config.intensityTier ||
    config.overloadFactor
  )
}

const UNIT_SUFFIX: Record<string, string> = {
  time: 's',
  calories: ' cal',
}

function unitFor(modality: string): string {
  return UNIT_SUFFIX[modality] ?? ' reps'
}

// "Couplet (2 movements)" → "Couplet", "21-15-9 (Descending reps)" → "21-15-9".
// Workout-config labels are tuned for the form UI; share output is tighter.
function shortLabel(label: string): string {
  return label.replace(/\s*\([^)]*\)\s*$/, '').trim()
}

function rowFromMovement(m: GeneratedWorkout['movements'][number]): ShareRow {
  return { primary: `${m.units}${unitFor(m.exercise.modality)}`, secondary: m.exercise.name }
}

function eyebrowFor(focusLabel: string, targetTime: number, type: WorkoutType): string {
  const suffix = type === 'totalreps' ? 'reps target' : 'min target'
  return `${focusLabel} · ${targetTime} ${suffix}`
}

function headlineFor(estMinutes: number, count: number): string {
  return `${estMinutes} min · ${count} movement${count === 1 ? '' : 's'}`
}

function textHeaderFor(
  typeLabel: string,
  focusLabel: string,
  targetTime: number,
  type: WorkoutType
): string {
  if (type === 'emom' || type === 'deathby') return `${typeLabel} · ${focusLabel}`
  const unit = type === 'totalreps' ? 'reps' : 'min'
  return `${typeLabel} · ${focusLabel} · ${targetTime} ${unit}`
}

function textFooterFor(rounds: number, estMinutes: number): string {
  if (rounds > 1) return `${rounds} rounds\nEst. ${estMinutes} min`
  return `Est. ${estMinutes} min`
}

function footerUrlFor(seed: string | null): string {
  const base = 'ironvolume.com/workout-generator'
  return seed ? `${base}?seed=${seed}` : base
}

/**
 * Build the canonical ShareSpec for the main workout generator. Includes the
 * full setup query string in the share link so a recipient lands on the exact
 * same workout regardless of their last-used settings (the seed alone is only
 * deterministic given a matching config).
 */
export function encodeFullWorkout(
  workout: GeneratedWorkout,
  type: WorkoutType,
  focus: WorkoutFocus,
  targetTime: number
): string {
  const slim = (m: GeneratedWorkout['movements'][number]) => ({
    exercise: { name: m.exercise.name },
    units: m.units,
  })
  const payload = {
    type,
    focus,
    targetTime,
    workout: {
      movements: workout.movements.map(slim),
      rounds: workout.rounds,
      estimatedTime: Math.round(workout.estimatedTime),
      ...(workout.scheme ? { scheme: workout.scheme } : {}),
      ...(workout.emom
        ? {
            emom: {
              mode: workout.emom.mode,
              intervalSeconds: workout.emom.intervalSeconds,
              totalMinutes: workout.emom.totalMinutes,
              schedule: workout.emom.schedule.map((slot) => slot.map(slim)),
            },
          }
        : {}),
    },
  }
  return btoa(unescape(encodeURIComponent(JSON.stringify(payload))))
}

export function buildMainShareSpec(inputs: MainShareInputs): ShareSpec {
  const { workout, focus, type, targetTime, seed } = inputs
  const focusLabel = WORKOUT_CONFIG.focusOptions.find((o) => o.value === focus)?.label ?? focus
  const fullTypeLabel = WORKOUT_CONFIG.typeOptions.find((o) => o.value === type)?.label ?? type
  const typeLabel = shortLabel(fullTypeLabel)
  const estMinutes = Math.round(workout.estimatedTime / 60)
  const summary = schemeSummary(workout, type)
  const rows = workout.movements.map((m) =>
    workout.scheme
      ? { ...rowFromMovement(m), primary: movementAmount(workout, type, m) ?? '' }
      : rowFromMovement(m)
  )
  const setupQs = encodeSetup({
    focus,
    type,
    targetTime,
    equipment: inputs.equipment,
    emomMode: inputs.emomMode,
    emomInterval: inputs.emomInterval,
    emomTotal: inputs.emomTotal,
    formatOptions: inputs.formatOptions,
  })

  return {
    card: {
      badge: typeLabel.toUpperCase(),
      eyebrow: eyebrowFor(focusLabel, targetTime, type),
      headline: headlineFor(estMinutes, rows.length),
      rows,
      footnote: summary ?? (workout.rounds > 1 ? `${workout.rounds} rounds` : undefined),
      footerUrl: footerUrlFor(seed),
      footerPill: seed ? `Seed ${seed}` : undefined,
    },
    textHeader: textHeaderFor(typeLabel, focusLabel, targetTime, type),
    textFooter: summary
      ? `${summary}\nEst. ${estMinutes} min`
      : textFooterFor(workout.rounds, estMinutes),
    buildLink: () => {
      const base = `${window.location.origin}/workout-generator`
      if (inputs.edited) {
        return `${base}?w=${encodeURIComponent(encodeFullWorkout(workout, type, focus, targetTime))}`
      }
      const qs = seed ? `seed=${seed}&v=${EXERCISE_LIST_VERSION}&${setupQs}` : setupQs
      return `${base}?${qs}`
    },
    fileStem: `ironvolume-workout-${seed ?? Date.now()}`,
  }
}
