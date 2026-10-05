import { isDateKey } from '../lib/dailyDateKey'
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'

import type { DailyKettlebellSnapshot } from '../lib/dailyKettlebellSnapshots'

const ARCHIVE_DIR = path.join(process.cwd(), 'content/daily-kettlebell-wods')

const snapshots: Record<string, DailyKettlebellSnapshot> = fs.existsSync(ARCHIVE_DIR)
  ? Object.fromEntries(
      fs
        .readdirSync(ARCHIVE_DIR)
        .filter((f) => f.endsWith('.json') && isDateKey(f.slice(0, -5)))
        .map((f) => {
          const dateKey = f.slice(0, -5)
          const raw = fs.readFileSync(path.join(ARCHIVE_DIR, f), 'utf-8')
          return [dateKey, JSON.parse(raw) as DailyKettlebellSnapshot]
        })
    )
  : {}

const outPath = path.join(process.cwd(), 'lib', 'dailyKettlebellArchive.generated.ts')
const contents = [
  "import type { DailyKettlebellSnapshot } from './dailyKettlebellSnapshots'",
  '',
  `export const DAILY_KETTLEBELL_SNAPSHOTS: Record<string, DailyKettlebellSnapshot> = ${JSON.stringify(snapshots, null, 2)}`,
  '',
].join('\n')

fs.writeFileSync(outPath, contents)
execFileSync('npx', ['prettier', '--write', outPath], { stdio: 'inherit', shell: true })

console.log(`Wrote ${Object.keys(snapshots).length} daily kettlebell snapshots to ${outPath}`)
