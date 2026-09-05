'use client'

import Link from '@/components/Link'
import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { PageTitle } from '@/components/ui/page-title'
import { loadPrefs, setGoals, type UserGoals } from '@/lib/userPrefs'
import { getCurrentStreak, loadHistory, type HistoryEntry } from '@/lib/workoutHistory'

const ONE_WEEK = 7 * 24 * 60 * 60 * 1000
const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000

function sessionsLastWeek(entries: HistoryEntry[]): number {
  const cutoff = Date.now() - ONE_WEEK
  return entries.filter((e) => e.createdAt >= cutoff).length
}

function minutesLastMonth(entries: HistoryEntry[]): number {
  const cutoff = Date.now() - THIRTY_DAYS
  return entries
    .filter((e) => e.createdAt >= cutoff)
    .reduce((total, e) => total + Math.round(e.workout.estimatedTime / 60), 0)
}

interface ProgressBarProps {
  label: string
  current: number
  target: number
  unit: string
  hint?: string
}

function ProgressBar({ label, current, target, unit, hint }: ProgressBarProps) {
  const pct = target <= 0 ? 0 : Math.min(100, Math.round((current / target) * 100))
  const reached = pct >= 100
  return (
    <div className="border-2 border-ink bg-bone p-4 dark:border-bone dark:bg-ink">
      <div className="mb-1 flex items-baseline justify-between">
        <span className="font-mono text-[11px] font-bold uppercase tracking-widest text-fg">
          {label}
        </span>
        <span className="font-mono text-[11px] text-fg-muted">
          {current} / {target} {unit}
        </span>
      </div>
      <div
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        aria-label={`${label} progress`}
        className="h-3 border-2 border-ink dark:border-bone"
      >
        <div
          className={`h-full ${reached ? 'bg-lime' : 'bg-fg-muted'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      {hint && <p className="mt-2 text-xs text-fg-muted">{hint}</p>}
    </div>
  )
}

export default function GoalsPage() {
  const [goals, setGoalsState] = useState<UserGoals>({})
  const [entries, setEntries] = useState<HistoryEntry[]>([])
  const [hydrated, setHydrated] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setGoalsState(loadPrefs().goals)
    setEntries(loadHistory())
    setHydrated(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  const handleSave = () => {
    setGoals(goals)
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  const update = <K extends keyof UserGoals>(key: K, value: UserGoals[K]) => {
    setGoalsState((prev) => ({ ...prev, [key]: value }))
  }

  const sessionsTarget = goals.sessionsPerWeek ?? 3
  const minutesTarget = goals.monthlyVolumeMinutes ?? 240
  const streakTarget = goals.streakTargetDays ?? 7

  const sessionsCurrent = sessionsLastWeek(entries)
  const minutesCurrent = minutesLastMonth(entries)
  const streakCurrent = getCurrentStreak(entries)

  return (
    <main className="container mx-auto max-w-2xl px-4 py-8">
      <PageTitle eyebrow="Personalization" title="Goals" />

      {!hydrated ? (
        <div className="border-2 border-ink bg-surface-2 p-8 text-center text-sm text-fg-muted dark:border-bone dark:bg-ink-2">
          Loading…
        </div>
      ) : (
        <div className="space-y-6">
          <section aria-label="Progress" className="space-y-3">
            <ProgressBar
              label="Sessions this week"
              current={sessionsCurrent}
              target={sessionsTarget}
              unit="sessions"
              hint="Counts workouts saved in the last 7 days."
            />
            <ProgressBar
              label="Volume this month"
              current={minutesCurrent}
              target={minutesTarget}
              unit="min"
              hint="Estimated workout minutes in the last 30 days."
            />
            <ProgressBar
              label="Current streak"
              current={streakCurrent}
              target={streakTarget}
              unit="days"
              hint="Days in a row with at least one session."
            />
          </section>

          <section
            aria-label="Edit targets"
            className="space-y-3 border-2 border-ink bg-surface-2 p-6 dark:border-bone dark:bg-ink-2"
          >
            <h2 className="mb-2 font-display text-lg text-fg">Targets</h2>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-fg">Sessions per week</span>
              <input
                type="number"
                min={1}
                max={14}
                value={goals.sessionsPerWeek ?? ''}
                onChange={(e) =>
                  update('sessionsPerWeek', e.target.value ? Number(e.target.value) : undefined)
                }
                className="h-10 w-full border-2 border-ink bg-bone px-2 text-fg dark:border-bone dark:bg-ink"
                placeholder="3"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-fg">Monthly volume (minutes)</span>
              <input
                type="number"
                min={30}
                max={3000}
                step={30}
                value={goals.monthlyVolumeMinutes ?? ''}
                onChange={(e) =>
                  update(
                    'monthlyVolumeMinutes',
                    e.target.value ? Number(e.target.value) : undefined
                  )
                }
                className="h-10 w-full border-2 border-ink bg-bone px-2 text-fg dark:border-bone dark:bg-ink"
                placeholder="240"
              />
            </label>
            <label className="block text-sm">
              <span className="mb-1 block font-medium text-fg">Streak target (days)</span>
              <input
                type="number"
                min={1}
                max={365}
                value={goals.streakTargetDays ?? ''}
                onChange={(e) =>
                  update('streakTargetDays', e.target.value ? Number(e.target.value) : undefined)
                }
                className="h-10 w-full border-2 border-ink bg-bone px-2 text-fg dark:border-bone dark:bg-ink"
                placeholder="7"
              />
            </label>
          </section>

          <div role="status" aria-live="polite" className="sr-only">
            {saved ? 'Goals saved' : ''}
          </div>
          <div className="flex flex-wrap gap-3">
            <Button onClick={handleSave}>{saved ? 'Saved ✓' : 'Save targets'}</Button>
            <Button asChild variant="ghost">
              <Link href="/history">View history →</Link>
            </Button>
            <Button asChild variant="ghost">
              <Link href="/profile">Edit profile →</Link>
            </Button>
          </div>
        </div>
      )}
    </main>
  )
}
