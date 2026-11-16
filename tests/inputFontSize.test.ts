import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'

describe('shared Input', () => {
  it('uses a 16px base font so iOS does not zoom on focus', () => {
    const source = readFileSync('components/ui/input.tsx', 'utf8')
    expect(source).toMatch(/\btext-base\b/)
    expect(source).not.toMatch(/(?<![:\w-])text-sm\b/)
  })
})
