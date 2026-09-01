/**
 * Persists a day's HYROX WOD as a committed JSON snapshot so the generator's
 * output for that date is immutable even if generation rules change later.
 * Run via `pnpm snapshot:daily-wod [YYYY-MM-DD]` (defaults to today, UTC).
 */
import { existsSync, mkdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { format as prettierFormat, resolveConfig } from 'prettier'

import { getDailyHyroxWod, todayDateKey } from '../lib/dailyHyroxWod'
import { HYROX_WOD_GENERATOR_VERSION } from '../lib/hyroxWodGenerator'

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

async function main(): Promise<void> {
  const arg = process.argv[2]
  const dateKey = arg && arg.trim() ? arg.trim() : todayDateKey()

  if (!DATE_KEY_RE.test(dateKey)) {
    console.error(`Invalid date "${dateKey}" — expected YYYY-MM-DD`)
    process.exit(1)
  }
  if (dateKey > todayDateKey()) {
    console.error(`Refusing to snapshot a future date "${dateKey}"`)
    process.exit(1)
  }

  const outDir = path.join(process.cwd(), 'content', 'daily-wods')
  const outPath = path.join(outDir, `${dateKey}.json`)

  if (existsSync(outPath)) {
    console.log(`${dateKey}: exists`)
    return
  }

  const { seed, setup, workout } = getDailyHyroxWod(dateKey)
  const snapshot = {
    dateKey,
    seed,
    setup,
    workout,
    generatedAt: new Date().toISOString(),
    generatorVersion: HYROX_WOD_GENERATOR_VERSION,
  }

  const config = (await resolveConfig(outPath)) ?? {}
  const formatted = await prettierFormat(JSON.stringify(snapshot, null, 2), {
    ...config,
    filepath: outPath,
  })

  mkdirSync(outDir, { recursive: true })
  writeFileSync(outPath, formatted)
  console.log(`${dateKey}: wrote ${outPath}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
