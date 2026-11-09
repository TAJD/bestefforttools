import fs from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { decodeComplexSetup, isStaleLink } from '@/lib/kettlebellComplex/shareLink'
import { generateComplex } from '@/lib/kettlebellComplex/solver'
import { rngFromSeed } from '@/lib/seededRng'

const POST = path.join(process.cwd(), 'content/blog/kettlebell-complex-workouts-how-to-program.mdx')
const EXAMPLE = /Example: \[([^\]]+)\]\(\/kettlebell-complex-generator\?([^)]+)\) — ([^\n]+)/g

const examples = [...fs.readFileSync(POST, 'utf-8').matchAll(EXAMPLE)].map(
  ([, name, query, text]) => ({ name, query, text })
)

describe('kettlebell complex blog examples', () => {
  it('has examples to check', () => {
    expect(examples.length).toBeGreaterThanOrEqual(3)
  })

  it.each(examples)('$name links to a current complex that matches its text', (example) => {
    const setup = decodeComplexSetup(new URLSearchParams(example.query))
    expect(setup.seed, 'seed must be six lowercase letters or digits').toBeDefined()
    expect(isStaleLink(setup), 'regenerate this example for the current VOCAB_VERSION').toBe(false)
    const complex = generateComplex({
      bells: setup.bells ?? 'single',
      length: setup.length ?? 4,
      repScheme: setup.repScheme ?? 'descending',
      baseReps: setup.baseReps ?? 5,
      exclude: setup.exclude ?? [],
      variations: setup.variations ?? false,
      rng: rngFromSeed(setup.seed!),
    })
    expect(complex.name).toBe(example.name)
    const listed = complex.steps.map((step) => step.displayName.toLowerCase()).join(', ')
    expect(example.text.toLowerCase().startsWith(listed), `${example.text} vs ${listed}`).toBe(true)
  })
})
