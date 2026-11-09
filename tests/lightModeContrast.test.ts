import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

const ROOTS = ['components', 'viteapp']
const ALWAYS_DARK = [
  'components/ActiveWorkoutRunner.tsx',
  'components/DailyHyroxWodMarkDone.tsx',
  'viteapp/components/DailyHyroxWod.tsx',
  'viteapp/components/DailyKettlebellCard.tsx',
  'viteapp/components/Header.tsx',
]

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return tsxFiles(full)
    return full.endsWith('.tsx') && !full.endsWith('.test.tsx') ? [full] : []
  })
}

const BARE_LIME = /(?<![\w:-])(?:[\w-]+:)*(?:text|ring|outline|border)-lime\b/g

describe('light mode contrast', () => {
  it('never uses lime for text, focus rings or borders without a dark: prefix', () => {
    const offenders = ROOTS.flatMap(tsxFiles)
      .filter((file) => !ALWAYS_DARK.includes(file.split(path.sep).join('/')))
      .flatMap((file) =>
        [...readFileSync(file, 'utf8').matchAll(BARE_LIME)]
          .map((m) => m[0])
          .filter((cls) => !cls.startsWith('dark:') && !cls.includes(':dark:'))
          .map((cls) => `${file}: ${cls}`)
      )
    expect(offenders).toEqual([])
  })
})
