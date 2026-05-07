import { decodeSetup, hasSetupParams } from '@/lib/setupLink'
import type {
  EmomMode,
  Equipment,
  GeneratedWorkout,
  WorkoutFocus,
  WorkoutType,
} from '@/types/workouts'

export interface UrlHydration {
  pendingSeed: string | null
  setupPatch: {
    focus?: WorkoutFocus
    type?: WorkoutType
    targetTime?: number
    equipment?: Equipment[]
    emomMode?: EmomMode
    emomInterval?: number
    emomTotal?: number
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
  }
}

function readEncodedWorkout(params: URLSearchParams): UrlHydration['fullWorkout'] {
  const encoded = params.get('w')
  if (!encoded) return null
  try {
    const json = decodeURIComponent(escape(atob(encoded)))
    return JSON.parse(json) as NonNullable<UrlHydration['fullWorkout']>
  } catch {
    return null
  }
}

/**
 * Pure URL parser for the workout generator. Extracted so the component's
 * mount-time useEffect stays under cyclomatic-complexity budget — all the
 * branches live here instead of inline.
 */
export function hydrateFromUrl(params: URLSearchParams): UrlHydration {
  return {
    pendingSeed: readPendingSeed(params),
    setupPatch: readSetupPatch(params),
    fullWorkout: readEncodedWorkout(params),
  }
}
