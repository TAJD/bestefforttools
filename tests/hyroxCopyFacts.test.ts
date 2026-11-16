import { describe, it, expect } from 'vitest'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const root = join(__dirname, '..')

function filesIn(dir: string, match: RegExp) {
  const full = join(root, dir)
  return readdirSync(full)
    .filter((f) => match.test(f))
    .map((f) => ({ name: `${dir}/${f}`, text: readFileSync(join(full, f), 'utf8') }))
}

const files = [...filesIn('content/blog', /\.mdx$/), ...filesIn('viteapp/pages', /Faqs\.ts$/)]

const wrongPhrases: [string, RegExp][] = [
  ['sled distance of 25 m', /sled (push|pull)\*{0,2} \(25 ?m\)/i],
  ['sled pushed 25 m', /sled 25 ?m\b/i],
  ['75 wall ball reps', /\b75 reps\b|\b100\/75\b/i],
  ['Pro longer distances', /pro[^.\n]{0,80}longer distances/i],
]

describe('HYROX copy facts', () => {
  for (const [label, re] of wrongPhrases) {
    it(`does not state ${label}`, () => {
      const hits = files.filter((f) => re.test(f.text)).map((f) => f.name)
      expect(hits).toEqual([])
    })
  }
})
