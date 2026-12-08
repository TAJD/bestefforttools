import { beforeEach, describe, expect, it } from 'vitest'
import { readdirSync, readFileSync, statSync } from 'node:fs'
import { join, resolve } from 'node:path'
import { ALL_STORAGE_KEYS, resetEverything } from '@/lib/userPrefs'

const store: Record<string, string> = {}
Object.defineProperty(window, 'localStorage', {
  configurable: true,
  value: {
    getItem: (k: string) => (k in store ? store[k] : null),
    setItem: (k: string, v: string) => {
      store[k] = String(v)
    },
    removeItem: (k: string) => {
      delete store[k]
    },
    clear: () => {
      for (const k of Object.keys(store)) delete store[k]
    },
  },
})

const REAL_KEYS = [
  'ironvolume.userPrefs.v1',
  'ironvolume.workoutHistory.v1',
  'ironvolume.activityDays.v1',
  'ironvolume.prefs.v1',
  'ironvolume.progressiveOverload.v1',
  'ironvolume.bookend.v1',
  'ironvolume.hyroxTemplates.v1',
  'ironvolume.feedbackPrompts.v1',
  'athx-quick-start-dismissed',
  'hyrox-quick-start-dismissed',
  'workout-quick-start-expanded',
  'workoutTutorialDismissed',
  'tutorialCompleted',
]

const ROOT = resolve(__dirname, '..')
const SOURCE_DIRS = ['components', 'lib', 'viteapp', 'config']

function sourceFiles(dir: string): string[] {
  let out: string[] = []
  for (const name of readdirSync(dir)) {
    const full = join(dir, name)
    if (statSync(full).isDirectory()) {
      out = out.concat(sourceFiles(full))
    } else if (/\.(ts|tsx)$/.test(name) && !/\.test\.(ts|tsx)$/.test(name)) {
      out.push(full)
    }
  }
  return out
}

function keysLiteralInSource(): Set<string> {
  const found = new Set<string>()
  const patterns = [
    /['"`](ironvolume\.[A-Za-z0-9_-]+\.v\d+)['"`]/g,
    /storageKey=\{?\s*['"`]([^'"`]+)['"`]/g,
    /localStorage\.setItem\(\s*['"`]([^'"`]+)['"`]/g,
  ]
  for (const dir of SOURCE_DIRS) {
    for (const file of sourceFiles(join(ROOT, dir))) {
      const text = readFileSync(file, 'utf8')
      for (const re of patterns) {
        for (const m of text.matchAll(re)) found.add(m[1])
      }
    }
  }
  return found
}

describe('resetEverything', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('lists exactly the keys the app writes', () => {
    expect([...ALL_STORAGE_KEYS].sort()).toEqual([...REAL_KEYS].sort())
  })

  it('clears every real key', () => {
    for (const key of REAL_KEYS) window.localStorage.setItem(key, '1')
    window.localStorage.setItem('unrelated.key', 'keep')

    resetEverything()

    for (const key of REAL_KEYS) expect(window.localStorage.getItem(key)).toBeNull()
    expect(window.localStorage.getItem('unrelated.key')).toBe('keep')
  })

  it('covers every storage key literal found in source', () => {
    const missing = [...keysLiteralInSource()].filter((k) => !ALL_STORAGE_KEYS.includes(k))
    expect(missing).toEqual([])
  })
})
