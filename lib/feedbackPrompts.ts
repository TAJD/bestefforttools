import { STORAGE_KEYS } from '@/lib/storageKeys'

export const FEEDBACK_PROMPTS_KEY = STORAGE_KEYS.feedbackPrompts

export type PromptKind = 'difficulty' | 'missing'

const DAY_MS = 24 * 60 * 60 * 1000
const PAUSE_MS = 7 * DAY_MS
const MISSING_CADENCE_MS = 30 * DAY_MS
const DISMISSALS_BEFORE_PAUSE = 2
const MAX_SEEDS = 200

interface KindState {
  seeds: string[]
  dismissals: number
  pausedUntil: number
  lastShown: number
}

type State = Partial<Record<PromptKind, KindState>>

function read(): State | null {
  let raw: string | null
  try {
    raw = window.localStorage.getItem(FEEDBACK_PROMPTS_KEY)
  } catch {
    return null
  }
  try {
    const parsed: unknown = raw ? JSON.parse(raw) : null
    return parsed && typeof parsed === 'object' ? (parsed as State) : {}
  } catch {
    return {}
  }
}

function write(state: State): void {
  try {
    window.localStorage.setItem(FEEDBACK_PROMPTS_KEY, JSON.stringify(state))
  } catch {
    return
  }
}

function kindState(state: State, kind: PromptKind): KindState {
  const s = state[kind]
  return {
    seeds: Array.isArray(s?.seeds) ? s.seeds : [],
    dismissals: Number(s?.dismissals) || 0,
    pausedUntil: Number(s?.pausedUntil) || 0,
    lastShown: Number(s?.lastShown) || 0,
  }
}

function update(kind: PromptKind, change: (s: KindState) => void): void {
  const state = read() ?? {}
  const s = kindState(state, kind)
  change(s)
  write({ ...state, [kind]: s })
}

export function promptSeedKey(
  generatorId: string,
  seed: string | number | null
): string | undefined {
  return seed != null ? `${generatorId}:${seed}` : undefined
}

export function canPrompt(kind: PromptKind, seed: string | undefined, now = Date.now()): boolean {
  const state = read()
  if (!state) return false
  const s = kindState(state, kind)
  if (now < s.pausedUntil) return false
  if (seed !== undefined && s.seeds.includes(seed)) return false
  if (kind === 'missing' && s.lastShown && now - s.lastShown < MISSING_CADENCE_MS) return false
  return true
}

export function recordShown(kind: PromptKind, seed: string | undefined, now = Date.now()): void {
  update(kind, (s) => {
    s.lastShown = now
    if (seed !== undefined && !s.seeds.includes(seed)) {
      s.seeds = [...s.seeds, seed].slice(-MAX_SEEDS)
    }
  })
}

export function recordReply(kind: PromptKind, now = Date.now()): void {
  update(kind, (s) => {
    s.dismissals = 0
    s.pausedUntil = now + PAUSE_MS
  })
}

export function recordDismiss(kind: PromptKind, now = Date.now()): void {
  update(kind, (s) => {
    s.dismissals += 1
    if (s.dismissals >= DISMISSALS_BEFORE_PAUSE) {
      s.dismissals = 0
      s.pausedUntil = now + PAUSE_MS
    }
  })
}
