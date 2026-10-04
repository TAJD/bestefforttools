/**
 * Persists a day's kettlebell complex as a committed JSON snapshot so that
 * date's complex stays fixed even if the movement list changes later.
 * Run via `pnpm snapshot:daily-kettlebell [YYYY-MM-DD]` (defaults to today, UTC).
 */
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { format as prettierFormat, resolveConfig } from 'prettier'

import { getDailyKettlebellComplex, todayDateKey } from '../lib/dailyKettlebellComplex'
import { VOCAB_VERSION } from '../lib/kettlebellComplex/movements'
import { missingSnapshotDates } from '../lib/dailyWodBackfill'

const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

const OUT_DIR = path.join(process.cwd(), 'content', 'daily-kettlebell-wods')

async function main(): Promise<void> {
  const arg = process.argv[2]
  if (arg && arg.trim()) {
    await snapshot(arg.trim())
    return
  }
  const existing = existsSync(OUT_DIR)
    ? readdirSync(OUT_DIR)
        .filter((f) => DATE_KEY_RE.test(f.slice(0, -5)) && f.endsWith('.json'))
        .map((f) => f.slice(0, -5))
    : []
  for (const dateKey of missingSnapshotDates(existing, todayDateKey())) {
    await snapshot(dateKey)
  }
}

async function snapshot(dateKey: string): Promise<void> {
  if (!DATE_KEY_RE.test(dateKey)) {
    console.error(`Invalid date "${dateKey}" — expected YYYY-MM-DD`)
    process.exit(1)
  }
  if (dateKey > todayDateKey()) {
    console.error(`Refusing to snapshot a future date "${dateKey}"`)
    process.exit(1)
  }

  const outPath = path.join(OUT_DIR, `${dateKey}.json`)

  if (existsSync(outPath)) {
    console.log(`${dateKey}: exists`)
    return
  }

  const { seed, setup, complex } = getDailyKettlebellComplex(dateKey)
  const snapshot = {
    dateKey,
    seed,
    setup,
    complex,
    generatedAt: new Date().toISOString(),
    generatorVersion: String(VOCAB_VERSION),
  }

  const config = (await resolveConfig(outPath)) ?? {}
  const formatted = await prettierFormat(JSON.stringify(snapshot, null, 2), {
    ...config,
    filepath: outPath,
  })

  mkdirSync(OUT_DIR, { recursive: true })
  writeFileSync(outPath, formatted)
  console.log(`${dateKey}: wrote ${outPath}`)
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
