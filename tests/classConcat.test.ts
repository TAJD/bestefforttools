import { describe, it, expect } from 'vitest'
import { readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const full = path.join(dir, name)
    if (statSync(full).isDirectory()) return tsxFiles(full)
    return full.endsWith('.tsx') ? [full] : []
  })
}

const FUSED = /(?<!\\)[\w\]):-]['"] \+\s*\n\s*['"][\w[:-]/g

describe('class string concatenation', () => {
  it('never joins two class strings without a space between them', () => {
    const offenders = ['components', 'viteapp']
      .flatMap(tsxFiles)
      .flatMap((file) =>
        [...readFileSync(file, 'utf8').matchAll(FUSED)]
          .filter((m) => /(?:^|\s)[a-z-]+:?[a-z0-9-]*['"]/.test(m[0]))
          .map((m) => `${file}: ${m[0].replace(/\s+/g, ' ')}`)
      )
    expect(offenders).toEqual([])
  })
})
