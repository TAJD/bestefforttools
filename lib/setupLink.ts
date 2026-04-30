import { EQUIPMENT_PRESETS, detectPreset, type EquipmentPresetId } from '@/lib/equipmentPresets'
import type { EmomMode, Equipment, WorkoutFocus, WorkoutType } from '@/types/workouts'

export interface SetupInputs {
  focus: WorkoutFocus
  type: WorkoutType
  targetTime: number
  equipment: Equipment[]
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
}

const FOCUS_VALUES: WorkoutFocus[] = ['total', 'upper', 'lower']
const TYPE_VALUES: WorkoutType[] = ['couplet', 'triplet', 'totalreps', '21-15-9', 'emom']
const EMOM_MODE_VALUES: EmomMode[] = ['single', 'alternating', 'combo']

// Short codes keep equipment lists URL-friendly (avoids %20-laden names).
const EQUIPMENT_TO_CODE: Record<Equipment, string> = {
  'Body weight': 'bw',
  Dumbbell: 'db',
  Kettlebell: 'kb',
  Barbell: 'bb',
  'Assault bike': 'ab',
  Rower: 'rw',
  'Ski-erg': 'se',
  'Medicine ball': 'mb',
  Roller: 'rl',
  Bands: 'bd',
  Sandbag: 'sb',
}

const CODE_TO_EQUIPMENT: Record<string, Equipment> = Object.fromEntries(
  Object.entries(EQUIPMENT_TO_CODE).map(([k, v]) => [v, k as Equipment])
) as Record<string, Equipment>

const PRESET_IDS: EquipmentPresetId[] = EQUIPMENT_PRESETS.map((p) => p.id)

function encodeEquipment(equipment: Equipment[]): string {
  const preset = detectPreset(equipment)
  if (preset) return preset
  return equipment.map((e) => EQUIPMENT_TO_CODE[e]).join(',')
}

function decodeEquipment(raw: string): Equipment[] | null {
  if (PRESET_IDS.includes(raw as EquipmentPresetId)) {
    const preset = EQUIPMENT_PRESETS.find((p) => p.id === raw)
    return preset ? [...preset.equipment] : null
  }
  const codes = raw
    .split(',')
    .map((c) => c.trim())
    .filter(Boolean)
  if (codes.length === 0) return null
  const items = codes.map((c) => CODE_TO_EQUIPMENT[c]).filter((e): e is Equipment => Boolean(e))
  if (items.length === 0) return null
  return Array.from(new Set(items))
}

/** Build a query string (without leading `?`) that captures the inputs. */
export function encodeSetup(inputs: SetupInputs): string {
  const params = new URLSearchParams()
  params.set('f', inputs.focus)
  params.set('t', inputs.type)
  if (inputs.type !== '21-15-9' && inputs.type !== 'emom') {
    params.set('m', String(inputs.targetTime))
  }
  params.set('eq', encodeEquipment(inputs.equipment))
  if (inputs.type === 'emom') {
    params.set('em', inputs.emomMode)
    params.set('ei', String(inputs.emomInterval))
    params.set('et', String(inputs.emomTotal))
  }
  return params.toString()
}

export interface DecodedSetup {
  focus?: WorkoutFocus
  type?: WorkoutType
  targetTime?: number
  equipment?: Equipment[]
  emomMode?: EmomMode
  emomInterval?: number
  emomTotal?: number
}

/** Parse a URL's search params into a partial setup. Unknown values are dropped. */
export function decodeSetup(params: URLSearchParams): DecodedSetup {
  const out: DecodedSetup = {}

  const f = params.get('f')
  if (f && (FOCUS_VALUES as string[]).includes(f)) out.focus = f as WorkoutFocus

  const t = params.get('t')
  if (t && (TYPE_VALUES as string[]).includes(t)) out.type = t as WorkoutType

  const m = params.get('m')
  if (m !== null) {
    const n = Number(m)
    if (Number.isFinite(n) && n > 0 && n <= 600) out.targetTime = Math.round(n)
  }

  const eq = params.get('eq')
  if (eq) {
    const decoded = decodeEquipment(eq)
    if (decoded) out.equipment = decoded
  }

  const em = params.get('em')
  if (em && (EMOM_MODE_VALUES as string[]).includes(em)) out.emomMode = em as EmomMode

  const ei = params.get('ei')
  if (ei !== null) {
    const n = Number(ei)
    if (Number.isFinite(n) && n >= 1 && n <= 5) out.emomInterval = Math.round(n)
  }

  const et = params.get('et')
  if (et !== null) {
    const n = Number(et)
    if (Number.isFinite(n) && n >= 1 && n <= 60) out.emomTotal = Math.round(n)
  }

  return out
}

/** True if any of the recognized setup params are present in the URL. */
export function hasSetupParams(params: URLSearchParams): boolean {
  return ['f', 't', 'm', 'eq', 'em', 'ei', 'et'].some((k) => params.has(k))
}
