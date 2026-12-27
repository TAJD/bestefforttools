import { useSyncExternalStore } from 'react'
import { Check } from 'lucide-react'
import { Link } from '@/components/Link'
import { dailyKettlebellActivity } from '@/lib/dailyActivity'
import { useCurrentDailyKettlebell } from '@/lib/useCurrentDailyKettlebell'
import { hasLoggedActivity, hasLoggedToday, subscribeHistoryAndDay } from '@/lib/workoutHistory'

const notDone = () => false

function Item({
  href,
  eyebrow,
  title,
  summary,
  done,
}: {
  href: string
  eyebrow: string
  title: string
  summary: string
  done: boolean
}) {
  return (
    <li>
      <Link
        href={href}
        className="flex h-full items-center justify-between gap-3 border-2 border-ink bg-surface-2 p-4 text-fg !no-underline hover:bg-bone-2 dark:border-bone dark:bg-ink-2 dark:hover:bg-ink-3"
      >
        <span className="block">
          <span className="block font-mono text-[10px] uppercase tracking-widest text-fg-muted">
            {eyebrow}
          </span>
          <span className="block font-display text-2xl tracking-wide">{title}</span>
          <span className="block text-sm text-fg-muted">{summary}</span>
        </span>
        <span className="flex w-20 shrink-0 justify-end">
          {done && (
            <span className="inline-flex items-center gap-1 border-2 border-ink bg-lime px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-widest text-ink">
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              Done
            </span>
          )}
        </span>
      </Link>
    </li>
  )
}

export function AlsoToday() {
  const { daily, hasDatedPage } = useCurrentDailyKettlebell()
  const kettlebellKey = daily
    ? dailyKettlebellActivity(daily.dateKey, hasDatedPage, daily.complex.name).key
    : null
  const kettlebellDone = useSyncExternalStore(
    subscribeHistoryAndDay,
    () => kettlebellKey !== null && hasLoggedActivity(kettlebellKey),
    notDone
  )
  const coreDone = useSyncExternalStore(
    subscribeHistoryAndDay,
    () => hasLoggedToday('core-activation'),
    notDone
  )

  return (
    <section aria-labelledby="also-today-heading">
      <h2 id="also-today-heading">Also today</h2>
      <ul className="grid gap-3">
        {daily && (
          <Item
            href="/kettlebell-wod"
            eyebrow="Kettlebell complex of the day"
            title={daily.complex.name}
            summary={`${daily.complex.steps.length} movements · ${
              daily.setup.bells === 'double' ? 'two bells' : 'one bell'
            }`}
            done={kettlebellDone}
          />
        )}
        <Item
          href="/core-activation"
          eyebrow="Core"
          title="Core activation"
          summary="Three moves, about five minutes"
          done={coreDone}
        />
      </ul>
    </section>
  )
}
