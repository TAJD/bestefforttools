import { useEffect, useRef, useState } from 'react'
import { Download, FileJson, Flame, Trash2, Upload } from 'lucide-react'

import { PageTitle } from '@/components/ui/page-title'
import { Link } from '@/components/Link'
import MissingPromptSlot from '@/components/MissingPromptSlot'
import {
  clearHistory,
  entryActivity,
  TOOL_LABEL,
  getCurrentStreak,
  getDailyWorkoutCounts,
  getTotalSessions,
  getLongestStreak,
  historyToCsv,
  historyToJson,
  importHistoryFromJson,
  loadHistory,
  type HistoryEntry,
  type ImportMode,
} from '@/lib/workoutHistory'

const FOCUS_LABEL: Record<string, string> = {
  total: 'Total Body',
  lower: 'Lower',
  upper: 'Upper',
}
const TYPE_LABEL: Record<string, string> = {
  couplet: 'Couplet',
  triplet: 'Triplet',
  totalreps: 'Total Reps',
  '21-15-9': '21-15-9',
  emom: 'EMOM',
  chipper: 'Chipper',
  ladder: 'Ladder',
  deathby: 'Death by',
  everyx: 'Every X',
}

function formatDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function History() {
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [importMessage, setImportMessage] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setHydrated(true)
    setEntries(loadHistory())
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-[95%] py-8 sm:max-w-4xl">
        <PageTitle
          eyebrow="Track"
          title="History"
          description="Your saved workouts and streaks. Everything stays on this device."
        />
      </div>
    )
  }

  const currentStreak = getCurrentStreak()
  const longestStreak = getLongestStreak()
  const counts = getDailyWorkoutCounts(undefined, 30)
  const maxCount = Math.max(1, ...counts.map((c) => c.count))
  const totalSessions = getTotalSessions()

  const handleExport = () => {
    const csv = historyToCsv(entries)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ironvolume-history-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleExportJson = () => {
    const json = historyToJson(entries)
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `ironvolume-history-${new Date().toISOString().slice(0, 10)}.json`
    link.click()
    URL.revokeObjectURL(url)
  }

  const handleImportFile = async (file: File) => {
    setImportMessage(null)
    let mode: ImportMode = 'merge'
    if (entries.length > 0) {
      const replace = confirm(
        `You have ${entries.length} session${entries.length === 1 ? '' : 's'} on this device.\n\n` +
          'OK = REPLACE local history with the imported file.\n' +
          'Cancel = MERGE (keep existing, add new entries by id).'
      )
      mode = replace ? 'replace' : 'merge'
    }
    try {
      const text = await file.text()
      const result = importHistoryFromJson(text, mode)
      setEntries(loadHistory())
      setImportMessage(
        mode === 'replace'
          ? `Replaced. ${result.imported} session${result.imported === 1 ? '' : 's'} imported.`
          : `Merged. ${result.imported} added, ${result.skipped} skipped (duplicates, unreadable entries or over the ${result.total}-session limit).`
      )
    } catch (err) {
      setImportMessage(`Import failed: ${err instanceof Error ? err.message : 'unknown error'}`)
    }
  }

  const handleReset = () => {
    if (
      confirm(
        'Clear ALL workout history from this device? Favourites and pinned settings are NOT preserved.'
      )
    ) {
      clearHistory()
      setEntries([])
    }
  }

  return (
    <div className="mx-auto max-w-[95%] space-y-8 py-8 sm:max-w-4xl">
      <PageTitle
        eyebrow="Track"
        title="History"
        description="Your saved workouts and streaks. Everything stays on this device."
      />
      <p className="text-sm text-fg">
        <Link href="/goals">Set weekly and monthly goals →</Link>
      </p>

      {entries.length === 0 ? (
        <div className="border-2 border-ink bg-bone p-8 text-center dark:border-bone dark:bg-ink">
          <p className="font-mono text-sm uppercase tracking-widest text-fg-muted">
            No history yet
          </p>
          <p className="mt-2 text-fg">
            Finish a workout in any tool and it&apos;ll appear here. Everything stays on this device
            — no account, no cloud.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/workout-generator"
              className="inline-flex min-h-11 items-center border-2 border-ink bg-lime px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-ink no-underline hover:bg-ink hover:text-bone dark:border-bone"
            >
              Generate one →
            </Link>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex min-h-11 items-center gap-1 border-2 border-ink px-4 py-2 font-mono text-xs font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Import JSON
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                if (file) void handleImportFile(file)
                e.target.value = ''
              }}
            />
          </div>
          {importMessage && (
            <div
              role="status"
              className="mt-4 border-2 border-ink bg-bone p-3 font-mono text-[11px] text-fg dark:border-bone dark:bg-ink"
            >
              {importMessage}
            </div>
          )}
        </div>
      ) : (
        <>
          <section
            aria-labelledby="streaks-heading"
            className="grid gap-0 border-2 border-ink dark:border-bone sm:grid-cols-3"
          >
            <h2 id="streaks-heading" className="sr-only">
              Streaks and totals
            </h2>
            <div className="border-b-2 border-ink p-4 dark:border-bone sm:border-b-0 sm:border-r-2">
              <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                <Flame className="h-3.5 w-3.5" aria-hidden="true" /> Current streak
              </div>
              <div className="mt-1 font-display text-4xl tracking-wide text-fg">
                {currentStreak}
                <span className="ml-1 text-base text-fg-muted">d</span>
              </div>
            </div>
            <div className="border-b-2 border-ink p-4 dark:border-bone sm:border-b-0 sm:border-r-2">
              <div className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                Longest streak
              </div>
              <div className="mt-1 font-display text-4xl tracking-wide text-fg">
                {longestStreak}
                <span className="ml-1 text-base text-fg-muted">d</span>
              </div>
            </div>
            <div className="p-4">
              <div className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                Total sessions
              </div>
              <div className="mt-1 font-display text-4xl tracking-wide text-fg">
                {totalSessions}
              </div>
            </div>
          </section>

          <section
            aria-labelledby="chart-heading"
            className="border-2 border-ink bg-bone p-4 dark:border-bone dark:bg-ink"
          >
            <h2
              id="chart-heading"
              className="mb-4 font-mono text-[11px] font-bold uppercase tracking-widest text-fg"
            >
              Last 30 days
            </h2>
            <p className="sr-only">
              {counts.filter((c) => c.count > 0).length} active days in the last 30 days,{' '}
              {counts.reduce((sum, c) => sum + c.count, 0)} workout
              {counts.reduce((sum, c) => sum + c.count, 0) === 1 ? '' : 's'} total.
            </p>
            <div className="flex h-24 items-end gap-1" aria-hidden="true">
              {counts.map((c) => {
                const heightPct = c.count === 0 ? 0 : Math.max(8, (c.count / maxCount) * 100)
                const day = new Date(c.date.replace(/-/g, '/'))
                const label = day.toLocaleDateString(undefined, {
                  month: 'short',
                  day: 'numeric',
                })
                return (
                  <div
                    key={c.date}
                    className="group relative flex h-full flex-1 items-end"
                    title={`${label}: ${c.count} workout${c.count === 1 ? '' : 's'}`}
                  >
                    <div
                      className={`w-full ${
                        c.count > 0 ? 'bg-lime' : 'bg-bone-3 dark:bg-ink-3'
                      } border-t-2 border-ink dark:border-bone`}
                      style={{
                        height: `${heightPct}%`,
                        minHeight: c.count === 0 ? '2px' : undefined,
                      }}
                    />
                  </div>
                )
              })}
            </div>
            <div className="mt-2 flex justify-between font-mono text-[10px] uppercase tracking-widest text-fg-muted">
              <span>30 days ago</span>
              <span>Today</span>
            </div>
          </section>

          <section aria-labelledby="entries-heading">
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="entries-heading"
                className="font-mono text-[11px] font-bold uppercase tracking-widest text-fg"
              >
                Sessions
              </h2>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex min-h-11 items-center gap-1 border-2 border-ink px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" /> CSV
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="inline-flex min-h-11 items-center gap-1 border-2 border-ink px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
                >
                  <FileJson className="h-3.5 w-3.5" aria-hidden="true" /> JSON
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex min-h-11 items-center gap-1 border-2 border-ink px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink hover:bg-ink hover:text-bone dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
                >
                  <Upload className="h-3.5 w-3.5" aria-hidden="true" /> Import
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json,.json"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0]
                    if (file) void handleImportFile(file)
                    e.target.value = ''
                  }}
                />
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex min-h-11 items-center gap-1 border-2 border-ink px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted hover:border-danger hover:text-danger-text dark:border-bone"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Clear all
                </button>
              </div>
            </div>
            {importMessage && (
              <div
                role="status"
                className="mb-4 border-2 border-ink bg-bone p-3 font-mono text-[11px] text-fg dark:border-bone dark:bg-ink"
              >
                {importMessage}
              </div>
            )}
            <ul className="space-y-2">
              {entries.map((entry) => {
                const seed = (entry.workout as { seed?: string }).seed
                const activity = entryActivity(entry)
                return (
                  <li
                    key={entry.id}
                    className="flex flex-wrap items-center justify-between gap-3 border-2 border-ink bg-bone p-3 dark:border-bone dark:bg-ink"
                  >
                    <div>
                      <div className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
                        {formatDate(entry.createdAt)} ·{' '}
                        {activity ? TOOL_LABEL[activity.tool] : 'Workout Generator'}
                      </div>
                      {activity ? (
                        <>
                          <div className="mt-0.5 text-fg">{activity.title}</div>
                          <div className="text-sm text-fg-muted">{activity.summary}</div>
                        </>
                      ) : (
                        <div className="mt-0.5 text-fg">
                          {FOCUS_LABEL[entry.focus] ?? entry.focus} ·{' '}
                          {TYPE_LABEL[entry.type] ?? entry.type} ·{' '}
                          {entry.type === 'totalreps'
                            ? `${entry.targetTime} reps`
                            : `${entry.targetTime} min`}{' '}
                          · {entry.workout.movements.length} movement
                          {entry.workout.movements.length === 1 ? '' : 's'}
                        </div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {typeof entry.workoutRpe === 'number' && (
                        <span
                          title={`Workout RPE ${entry.workoutRpe}`}
                          className="border-2 border-ink bg-bone px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-ink dark:border-bone dark:bg-ink dark:text-bone"
                        >
                          RPE {entry.workoutRpe}
                        </span>
                      )}
                      {entry.favourite && (
                        <span
                          aria-label="Favourite"
                          title="Favourited"
                          className="border-2 border-ink bg-lime px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase tracking-widest text-ink dark:border-bone"
                        >
                          ★ Fav
                        </span>
                      )}
                      {activity && (
                        <Link
                          href={activity.href}
                          aria-label={`Open ${activity.title}`}
                          className="inline-flex min-h-11 items-center gap-1 border-2 border-ink px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink no-underline hover:bg-ink hover:text-bone dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
                        >
                          Open
                        </Link>
                      )}
                      {seed && (
                        <Link
                          href={`/workout-generator?seed=${seed}`}
                          className="inline-flex min-h-11 items-center gap-1 border-2 border-ink px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink no-underline hover:bg-ink hover:text-bone dark:border-bone dark:text-bone dark:hover:bg-lime dark:hover:text-ink"
                        >
                          Replay {seed}
                        </Link>
                      )}
                    </div>
                  </li>
                )
              })}
            </ul>
          </section>

          <MissingPromptSlot pageId="history" when={entries.length >= 3} />
        </>
      )}
    </div>
  )
}
