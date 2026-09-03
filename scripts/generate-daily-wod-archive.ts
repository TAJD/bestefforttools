import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

import type { DailyWodSnapshot } from '../lib/dailyWodArchive'

const ARCHIVE_DIR = path.join(process.cwd(), 'content/daily-wods')
const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

const snapshots: Record<string, DailyWodSnapshot> = fs.existsSync(ARCHIVE_DIR)
  ? Object.fromEntries(
      fs
        .readdirSync(ARCHIVE_DIR)
        .filter((f) => f.endsWith('.json') && DATE_KEY_RE.test(f.slice(0, -5)))
        .map((f) => {
          const dateKey = f.slice(0, -5)
          const raw = fs.readFileSync(path.join(ARCHIVE_DIR, f), 'utf-8')
          return [dateKey, JSON.parse(raw) as DailyWodSnapshot]
        })
    )
  : {}

const outPath = path.join(process.cwd(), 'lib', 'dailyWodArchive.generated.ts')
const contents = [
  "import type { DailyWodSnapshot } from './dailyWodArchive'",
  '',
  `export const DAILY_WOD_SNAPSHOTS: Record<string, DailyWodSnapshot> = ${JSON.stringify(snapshots, null, 2)}`,
  '',
].join('\n')

fs.writeFileSync(outPath, contents)
execFileSync('npx', ['prettier', '--write', outPath], { stdio: 'inherit', shell: true })

console.log(`Wrote ${Object.keys(snapshots).length} daily WOD snapshots to ${outPath}`)
