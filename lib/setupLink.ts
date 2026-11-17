import { EQUIPMENT_PRESETS, detectPreset, type EquipmentPresetId } from '@/lib/equipmentPresets'
import { activeFormatOptions, LADDER_SHAPES } from '@/lib/formatOptions'
import { readBoundedInt } from '@/lib/searchParamReader'
import type {
  EmomMode,
  Equipment,
  FormatOptions,
  LadderShape,
  WorkoutFocus,
  WorkoutType,
} from '@/types/workouts'

export interface SetupInputs {
  focus: WorkoutFocus
  type: WorkoutType
  targetTime: number
  equipment: Equipment[]
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
  formatOptions?: FormatOptions
}

const FOCUS_VALUES: WorkoutFocus[] = ['total', 'upper', 'lower']
const TYPE_VALUES: WorkoutType[] = [
  'couplet',
  'triplet',
  'totalreps',
  '21-15-9',
  'emom',
  'chipper',
  'ladder',
  'deathby',
  'everyx',
]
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
  Box: 'bx',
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
  if (inputs.type !== '21-15-9' && inputs.type !== 'emom' && inputs.type !== 'deathby') {
    params.set('m', String(inputs.targetTime))
  }
  params.set('eq', encodeEquipment(inputs.equipment))
  if (inputs.type === 'emom') {
    params.set('em', inputs.emomMode)
    params.set('ei', String(inputs.emomInterval))
    params.set('et', String(inputs.emomTotal))
  }
  const format = activeFormatOptions(inputs.type, inputs.formatOptions)
  if (format.ladderShape) params.set('ls', format.ladderShape)
  if (format.deathByIncrement) params.set('di', String(format.deathByIncrement))
  if (format.everyXMinutes) params.set('xi', String(format.everyXMinutes))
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
  formatOptions: FormatOptions
}

/** Parse a URL's search params into a partial setup. Unknown values are dropped. */
export function decodeSetup(params: URLSearchParams): DecodedSetup {
  const out: DecodedSetup = { formatOptions: {} }

  const f = params.get('f')
  if (f && (FOCUS_VALUES as string[]).includes(f)) out.focus = f as WorkoutFocus

  const t = params.get('t')
  if (t && (TYPE_VALUES as string[]).includes(t)) out.type = t as WorkoutType

  const targetTime = readBoundedInt(params, 'm', 1, 600)
  if (targetTime != null) out.targetTime = targetTime

  const eq = params.get('eq')
  if (eq === '') out.equipment = []
  if (eq) {
    const decoded = decodeEquipment(eq)
    if (decoded) out.equipment = decoded
  }

  const em = params.get('em')
  if (em && (EMOM_MODE_VALUES as string[]).includes(em)) out.emomMode = em as EmomMode

  const emomInterval = readBoundedInt(params, 'ei', 1, 5)
  if (emomInterval != null) out.emomInterval = emomInterval

  const emomTotal = readBoundedInt(params, 'et', 1, 60)
  if (emomTotal != null) out.emomTotal = emomTotal

  const ls = params.get('ls')
  if (ls && (LADDER_SHAPES as string[]).includes(ls))
    out.formatOptions.ladderShape = ls as LadderShape
  const deathByIncrement = readBoundedInt(params, 'di', 1, 3)
  if (deathByIncrement != null) out.formatOptions.deathByIncrement = deathByIncrement
  const everyXMinutes = readBoundedInt(params, 'xi', 2, 5)
  if (everyXMinutes != null) out.formatOptions.everyXMinutes = everyXMinutes

  return out
}

/** True if any of the recognized setup params are present in the URL. */
export function hasSetupParams(params: URLSearchParams): boolean {
  return ['f', 't', 'm', 'eq', 'em', 'ei', 'et', 'ls', 'di', 'xi'].some((k) => params.has(k))
}
