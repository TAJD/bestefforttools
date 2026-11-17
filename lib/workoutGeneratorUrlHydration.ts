import { z } from 'zod'
import { decodeSetup, hasSetupParams } from '@/lib/setupLink'
import {
  canonicalExerciseName,
  EXERCISE_LIST_VERSION,
  EXERCISES,
  WORKOUT_CONFIG,
} from '@/lib/workoutConstants'
import { readBoundedInt } from '@/lib/searchParamReader'
import type {
  EmomMode,
  Equipment,
  Exercise,
  GeneratedWorkout,
  FormatOptions,
  WorkoutFocus,
  WorkoutType,
} from '@/types/workouts'

export interface UrlHydration {
  pendingSeed: string | null
  /** The seed link was made against an older exercise list, so it may not replay. */
  staleSeed: boolean
  setupPatch: {
    focus?: WorkoutFocus
    type?: WorkoutType
    targetTime?: number
    equipment?: Equipment[]
    emomMode?: EmomMode
    emomInterval?: number
    emomTotal?: number
    formatOptions?: FormatOptions
  }
  fullWorkout: {
    type: WorkoutType
    focus: WorkoutFocus
    targetTime: number
    workout: GeneratedWorkout
  } | null
}

const SEED_PATTERN = /^[a-z0-9]{6}$/

function readPendingSeed(params: URLSearchParams): string | null {
  const seedParam = params.get('seed')
  if (seedParam && SEED_PATTERN.test(seedParam)) return seedParam
  return null
}

function readSetupPatch(params: URLSearchParams): UrlHydration['setupPatch'] {
  if (params.get('w')) return {}
  if (!hasSetupParams(params)) return {}
  const setup = decodeSetup(params)
  return {
    ...(setup.focus ? { focus: setup.focus } : {}),
    ...(setup.type ? { type: setup.type } : {}),
    ...(setup.targetTime ? { targetTime: setup.targetTime } : {}),
    ...(setup.equipment ? { equipment: setup.equipment } : {}),
    ...(setup.emomMode ? { emomMode: setup.emomMode } : {}),
    ...(setup.emomInterval ? { emomInterval: setup.emomInterval } : {}),
    ...(setup.emomTotal ? { emomTotal: setup.emomTotal } : {}),
    formatOptions: setup.formatOptions,
  }
}

const EXERCISE_BY_NAME = new Map<string, Exercise>(EXERCISES.map((ex) => [ex.name, ex]))

const typeValues = WORKOUT_CONFIG.typeOptions.map((o) => o.value) as [WorkoutType, ...WorkoutType[]]
const focusValues = WORKOUT_CONFIG.focusOptions.map((o) => o.value) as [
  WorkoutFocus,
  ...WorkoutFocus[],
]

const movementSchema = z
  .object({
    exercise: z.object({ name: z.string() }).passthrough(),
    units: z.number().int().min(0).max(1000),
  })
  .transform((m, ctx) => {
    const exercise = EXERCISE_BY_NAME.get(canonicalExerciseName(m.exercise.name))
    if (!exercise) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, message: 'unknown exercise' })
      return z.NEVER
    }
    return { exercise, units: m.units }
  })

const encodedWorkoutSchema = z.object({
  type: z.enum(typeValues),
  focus: z.enum(focusValues),
  targetTime: z.number().int().min(1).max(7200),
  workout: z.object({
    movements: z.array(movementSchema).min(1).max(10),
    rounds: z.number().int().min(1).max(100),
    estimatedTime: z.number().min(0).max(36000),
    scheme: z
      .discriminatedUnion('kind', [
        z.object({
          kind: z.literal('ladder'),
          rungs: z.array(z.number().int().min(1).max(100)).min(1).max(40),
        }),
        z.object({ kind: z.literal('deathby'), increment: z.number().int().min(1).max(10) }),
        z.object({
          kind: z.literal('everyx'),
          intervalSeconds: z.number().int().min(30).max(900),
        }),
      ])
      .optional(),
    emom: z
      .object({
        mode: z.enum(['single', 'alternating', 'combo']),
        intervalSeconds: z.number().int().min(1).max(600),
        totalMinutes: z.number().int().min(1).max(120),
        schedule: z.array(z.array(movementSchema).max(4)).max(120),
      })
      .optional(),
  }),
})

function readEncodedWorkout(params: URLSearchParams): UrlHydration['fullWorkout'] {
  const encoded = params.get('w')
  if (!encoded) return null
  let raw: unknown
  try {
    raw = JSON.parse(decodeURIComponent(escape(atob(encoded))))
  } catch {
    return null
  }
  const parsed = encodedWorkoutSchema.safeParse(raw)
  return parsed.success ? parsed.data : null
}

/**
 * Pure URL parser for the workout generator. Extracted so the component's
 * mount-time useEffect stays under cyclomatic-complexity budget — all the
 * branches live here instead of inline.
 */
export function hydrateFromUrl(params: URLSearchParams): UrlHydration {
  const pendingSeed = readPendingSeed(params)
  return {
    pendingSeed,
    staleSeed:
      pendingSeed !== null &&
      readBoundedInt(params, 'v', 1, Number.MAX_SAFE_INTEGER) !== EXERCISE_LIST_VERSION,
    setupPatch: readSetupPatch(params),
    fullWorkout: readEncodedWorkout(params),
  }
}
