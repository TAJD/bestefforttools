import { useEffect, useState } from 'react'

import { Button } from '@/components/ui/button'
import { PageTitle } from '@/components/ui/page-title'
import { ToolPanel } from '@/components/ui/tool-panel'
import { Link } from '@/components/Link'
import { loadPrefs, setGoals, type UserGoals } from '@/lib/userPrefs'
import {
  getCurrentStreak,
  getDailyWorkoutCounts,
  loadHistory,
  type HistoryEntry,
} from '@/lib/workoutHistory'
import { NumberField } from '@/components/ui/number-field'

const THIRTY_DAYS = 30 * 24 * 60 * 60 * 1000

function sessionsLastWeek(): number {
  return getDailyWorkoutCounts(undefined, 7).reduce((total, d) => total + d.count, 0)
}

function minutesLastMonth(entries: HistoryEntry[]): number {
  const cutoff = Date.now() - THIRTY_DAYS
  return entries
    .filter((e) => e.completedAt !== undefined && e.completedAt >= cutoff)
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

export function Goals() {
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

  const sessionsCurrent = sessionsLastWeek()
  const minutesCurrent = minutesLastMonth(entries)
  const streakCurrent = getCurrentStreak()

  return (
    <div className="container mx-auto max-w-2xl px-4 py-8">
      <PageTitle
        eyebrow="Personalization"
        title="Goals"
        description="Set weekly, monthly and streak targets. Progress comes from workouts saved on this device."
      />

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
              hint="Estimated minutes from workouts you finished in the last 30 days."
            />
            <ProgressBar
              label="Current streak"
              current={streakCurrent}
              target={streakTarget}
              unit="days"
              hint="Days in a row with at least one session."
            />
          </section>

          <ToolPanel title="Targets" className="space-y-4">
            <NumberField
              label="Sessions per week"
              min={1}
              max={14}
              emptyValue={0}
              live
              placeholder="3"
              value={goals.sessionsPerWeek ?? 0}
              onChange={(v) => update('sessionsPerWeek', v === 0 ? undefined : v)}
              inputClassName="w-full"
            />
            <NumberField
              label="Monthly volume (minutes)"
              min={30}
              max={3000}
              step={30}
              emptyValue={0}
              live
              placeholder="240"
              value={goals.monthlyVolumeMinutes ?? 0}
              onChange={(v) => update('monthlyVolumeMinutes', v === 0 ? undefined : v)}
              inputClassName="w-full"
            />
            <NumberField
              label="Streak target (days)"
              min={1}
              max={365}
              emptyValue={0}
              live
              placeholder="7"
              value={goals.streakTargetDays ?? 0}
              onChange={(v) => update('streakTargetDays', v === 0 ? undefined : v)}
              inputClassName="w-full"
            />
          </ToolPanel>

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
    </div>
  )
}
