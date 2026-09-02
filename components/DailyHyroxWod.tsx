'use client'

import { useEffect, useMemo, useState, useSyncExternalStore } from 'react'
import Link from 'next/link'
import { ArrowRight, Check } from 'lucide-react'
import {
  getDailyHyroxWod,
  todayDateKey,
  type DailyHyroxWod as DailyHyroxWodData,
} from '@/lib/dailyHyroxWod'
import { buildHyroxWodShareSpec } from '@/lib/hyroxWodSharePayload'
import { enrichDailyWod } from '@/lib/dailyWodEnrichment'
import { hasLoggedHyroxWod, saveHistoryEntry } from '@/lib/workoutHistory'

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

const subscribeNoop = () => () => {}
const getServerDateKey = () => null

interface DailyHyroxWodProps {
  className?: string
  /** Server-computed WOD to render immediately, skipping the client-side compute. */
  daily?: DailyHyroxWodData | null
}

export function DailyHyroxWod({ className = '', daily: dailyProp }: DailyHyroxWodProps) {
  const dateKey = useSyncExternalStore<string | null>(subscribeNoop, todayDateKey, getServerDateKey)

  const clientDaily = useMemo(() => (dateKey ? getDailyHyroxWod(dateKey) : null), [dateKey])
  const daily =
    dailyProp && (dateKey === null || dailyProp.dateKey === dateKey) ? dailyProp : clientDaily
  const card = useMemo(
    () =>
      daily
        ? buildHyroxWodShareSpec({
            workout: daily.workout,
            format: daily.setup.format,
            exerciseIds: daily.setup.exerciseIds,
            durationMinutes: daily.setup.durationMinutes!,
            intervalSeconds: daily.setup.intervalSeconds!,
            workSeconds: daily.setup.workSeconds!,
            restSeconds: daily.setup.restSeconds!,
            totalRounds: daily.setup.totalRounds!,
            seed: daily.seed,
          }).card
        : null,
    [daily]
  )

  const [logged, setLogged] = useState(false)
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    /* eslint-disable-next-line react-hooks/set-state-in-effect */
    setLogged(daily ? hasLoggedHyroxWod(daily.dateKey) : false)
  }, [daily])

  function handleMarkDone() {
    if (!daily) return
    const estimatedMinutes = enrichDailyWod(
      daily.workout,
      daily.setup,
      daily.dateKey
    ).estimatedMinutes
    saveHistoryEntry({
      type: 'hyrox-wod',
      focus: 'total',
      targetTime: estimatedMinutes,
      workout: { movements: [], rounds: 1, estimatedTime: estimatedMinutes * 60 },
      source: 'hyrox-wod',
      hyroxDateKey: daily.dateKey,
    })
    setLogged(true)
    setAnnouncement('Marked as done for today')
  }

  return (
    <section
      aria-labelledby="daily-wod-heading"
      className={`relative min-h-[320px] border-2 border-ink bg-ink p-6 text-bone dark:border-bone sm:p-8 ${className}`}
    >
      <div className="absolute inset-0 opacity-20">
        <div
          aria-hidden="true"
          className="h-full w-full"
          style={{
            backgroundImage:
              'repeating-linear-gradient(45deg, currentColor 0 1px, transparent 1px 14px)',
          }}
        />
      </div>
      <div className="relative flex h-full min-h-[272px] flex-col justify-between gap-6">
        <div className="flex items-center justify-between font-mono text-[10px] uppercase tracking-widest text-bone/60">
          <span>HYROX WOD of the day</span>
          <span>{daily ? DATE_FORMAT.format(new Date(`${daily.dateKey}T00:00:00Z`)) : '—'}</span>
        </div>

        {daily && card ? (
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-lime">
              {card.eyebrow}
            </div>
            <h2
              id="daily-wod-heading"
              className="mt-2 font-display text-4xl leading-none text-bone sm:text-5xl"
            >
              {card.badge}
            </h2>
            <ul className="mt-6 space-y-2 font-mono text-sm">
              {card.rows.map((row) => (
                <li key={row.secondary} className="flex justify-between gap-4">
                  <span>{row.secondary}</span>
                  <span className="text-lime">{row.primary}</span>
                </li>
              ))}
            </ul>
            {card.footnote && (
              <p className="mt-3 font-mono text-[10px] uppercase tracking-widest text-bone/60">
                {card.footnote}
              </p>
            )}
          </div>
        ) : (
          <div aria-hidden="true" className="space-y-3">
            <div className="h-3 w-24 bg-bone/20" />
            <div className="h-10 w-40 bg-bone/20" />
            <div className="h-4 w-full bg-bone/10" />
            <div className="h-4 w-3/4 bg-bone/10" />
          </div>
        )}

        <div role="status" aria-live="polite" className="sr-only">
          {announcement}
        </div>

        <div className="flex flex-wrap items-end justify-between gap-4 border-t-2 border-bone/20 pt-4 font-mono text-[10px] uppercase tracking-widest">
          <span className="text-bone/60">
            {daily ? `Seed ${daily.seed}` : 'Same WOD for everyone today'}
          </span>
          <div className="flex items-center gap-4">
            {daily &&
              (logged ? (
                <span className="inline-flex min-h-[44px] items-center gap-2 text-lime">
                  <Check className="h-3 w-3" aria-hidden="true" />
                  Done today
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleMarkDone}
                  className="inline-flex min-h-[44px] items-center gap-2 text-lime no-underline hover:underline"
                >
                  Mark as done
                </button>
              ))}
            {daily && (
              <Link
                href={`/hyrox-wod/${daily.dateKey}`}
                className="inline-flex min-h-[44px] items-center gap-2 text-lime no-underline hover:underline"
              >
                Open &amp; share
                <ArrowRight className="h-3 w-3" aria-hidden="true" />
              </Link>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
