'use client'

export interface HyroxTransitionTemplate {
  id: string
  name: string
  createdAt: number
  exerciseId: number
  timeBoxValue: number
  percentageRaceDistance: number
  includeRunning: boolean
}

const KEY = 'ironvolume.hyroxTemplates.v1'

export function loadTemplates(): HyroxTransitionTemplate[] {
  if (typeof window === 'undefined') return []
  try {
    const raw = window.localStorage.getItem(KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as HyroxTransitionTemplate[]
    return Array.isArray(parsed) ? parsed.sort((a, b) => b.createdAt - a.createdAt) : []
  } catch {
    return []
  }
}

function write(templates: HyroxTransitionTemplate[]) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(templates))
  } catch {
    // ignore
  }
}

export function saveTemplate(
  template: Omit<HyroxTransitionTemplate, 'id' | 'createdAt'>
): HyroxTransitionTemplate {
  const now = Date.now()
  const newTemplate: HyroxTransitionTemplate = {
    // cofferdam-ignore: Refactor.HyroxRng: template ID minter — non-deterministic on purpose so concurrent saves can't collide via deterministic RNG
    id: `${now}-${Math.random().toString(36).slice(2, 8)}`,
    createdAt: now,
    ...template,
  }
  const existing = loadTemplates()
  // Replace any existing template with the same name (case-insensitive).
  const filtered = existing.filter((t) => t.name.toLowerCase() !== template.name.toLowerCase())
  write([newTemplate, ...filtered])
  return newTemplate
}

export function removeTemplate(id: string): HyroxTransitionTemplate[] {
  const next = loadTemplates().filter((t) => t.id !== id)
  write(next)
  return next
}
