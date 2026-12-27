import { useEffect, useState } from 'react'
import { ArrowRight, Flame, History } from 'lucide-react'
import { Link } from '@/components/Link'
import {
  entryActivity,
  getCurrentStreak,
  loadHistory,
  TOOL_LABEL,
  type HistoryEntry,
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

function formatRelative(ts: number): string {
  const diffMs = Date.now() - ts
  const minutes = Math.round(diffMs / 60_000)
  if (minutes < 1) return 'Just now'
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.round(hours / 24)
  return `${days}d ago`
}

export function ContinueLastSession() {
  const [entry, setEntry] = useState<HistoryEntry | null>(null)
  const [streak, setStreak] = useState(0)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setHydrated(true)
    const history = loadHistory()
    if (history.length > 0) setEntry(history[0])
    setStreak(getCurrentStreak())
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  if (!hydrated || !entry) return null

  const activity = entryActivity(entry)
  const movementCount = entry.workout.movements.length
  const targetLabel =
    entry.type === 'totalreps' ? `${entry.targetTime} reps` : `${entry.targetTime}-min`

  return (
    <section
      aria-labelledby="continue-heading"
      className="border-2 border-ink bg-bone dark:border-bone dark:bg-ink"
    >
      <div className="grid gap-0 sm:grid-cols-[auto_1fr_auto] sm:items-stretch">
        <div className="flex items-center gap-3 border-b-2 border-ink bg-lime px-5 py-4 dark:border-bone sm:border-b-0 sm:border-r-2">
          <History className="h-5 w-5 text-ink" aria-hidden="true" />
          <span
            id="continue-heading"
            className="font-mono text-[11px] font-bold uppercase tracking-widest text-ink"
          >
            Continue
          </span>
        </div>
        <div className="px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="font-mono text-[10px] uppercase tracking-widest text-fg-muted">
              {formatRelative(entry.createdAt)} ·{' '}
              {activity
                ? TOOL_LABEL[activity.tool]
                : `${FOCUS_LABEL[entry.focus] ?? entry.focus} · ${TYPE_LABEL[entry.type] ?? entry.type}`}
            </div>
            {streak > 1 && (
              <span
                aria-label={`Current streak: ${streak} days`}
                className="inline-flex items-center gap-1 border-2 border-ink bg-bone px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-widest text-ink dark:border-bone dark:bg-ink dark:text-bone"
              >
                <Flame className="h-3 w-3" aria-hidden="true" />
                {streak}d
              </span>
            )}
          </div>
          <div className="mt-1 font-display text-2xl tracking-wide text-fg">
            {activity
              ? activity.title
              : `${targetLabel} · ${movementCount} movement${movementCount === 1 ? '' : 's'}`}
          </div>
        </div>
        <div className="flex items-stretch border-t-2 border-ink dark:border-bone sm:border-l-2 sm:border-t-0">
          <Link
            href={activity?.href ?? '/workout-generator'}
            className="inline-flex w-full items-center justify-center gap-2 px-5 py-4 font-mono text-xs font-bold uppercase tracking-widest text-fg no-underline transition-colors hover:bg-ink hover:text-bone dark:hover:bg-lime dark:hover:text-ink"
          >
            {activity ? 'Open' : 'Resume'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  )
}
