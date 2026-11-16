import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { HYROX_EXERCISES } from '@/lib/hyroxExerciseData'
import { EXERCISES } from '@/lib/workoutConstants'

describe('bodyweight exercises name no equipment (IV-409)', () => {
  it('no exercise tagged Body weight has box, ball, bell or bar in its name', () => {
    const offenders = EXERCISES.filter(
      (ex) =>
        ex.equipment === 'Body weight' &&
        /\b(box|ball|bell|bar|barbell|kettlebell)\b/i.test(ex.name)
    ).map((ex) => ex.name)
    expect(offenders).toEqual([])
  })
})

describe('HYROX race figures in copy match the exercise data (IV-407)', () => {
  const blogDir = join(process.cwd(), 'content', 'blog')
  const files = readdirSync(blogDir).filter((f) => f.endsWith('.mdx'))

  for (const station of HYROX_EXERCISES) {
    it(`${station.name} is quoted at its race ${station.unit === 'rep' ? 'reps' : 'distance'}`, () => {
      const pattern = new RegExp(`${station.name}\\*{0,2} \\((\\d+) ?(m|reps)\\b`, 'g')
      let quotes = 0
      for (const file of files) {
        const text = readFileSync(join(blogDir, file), 'utf8')
        for (const match of text.matchAll(pattern)) {
          quotes++
          expect(Number(match[1]), `${file}: ${match[0]}`).toBe(station.competitionDistance)
        }
      }
      expect(quotes).toBeGreaterThan(0)
    })
  }

  it('sleds quoted together use the race distance', () => {
    for (const file of files) {
      const text = readFileSync(join(blogDir, file), 'utf8')
      for (const match of text.matchAll(/Sled Push\/Pull \((\d+) ?m/g)) {
        expect(Number(match[1]), file).toBe(50)
      }
    }
  })
})
