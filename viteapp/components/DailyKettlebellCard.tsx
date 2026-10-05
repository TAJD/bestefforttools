import { Link } from '@/components/Link'
import { ArrowRight } from 'lucide-react'
import type { DailyKettlebellSnapshot } from '@/lib/dailyKettlebellSnapshots'

const DATE_FORMAT = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
})

interface DailyKettlebellCardProps {
  className?: string
  daily: DailyKettlebellSnapshot | null
  hasDatedPage?: boolean
}

export function DailyKettlebellCard({
  className = '',
  daily,
  hasDatedPage = true,
}: DailyKettlebellCardProps) {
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
          <span>Kettlebell complex of the day</span>
          <span>{daily ? DATE_FORMAT.format(new Date(`${daily.dateKey}T00:00:00Z`)) : '—'}</span>
        </div>

        {daily ? (
          <div>
            <div className="font-mono text-[10px] uppercase tracking-widest text-lime">
              {daily.setup.bells === 'double' ? 'Two bells' : 'One bell'} ·{' '}
              {daily.complex.steps.length} movements · bell never touches down
            </div>
            <h2
              id="daily-wod-heading"
              className="mt-2 font-display text-4xl leading-none text-bone sm:text-5xl"
            >
              {daily.complex.name}
            </h2>
            <ul className="mt-6 space-y-2 font-mono text-sm">
              {daily.complex.steps.map((step) => (
                <li key={step.movement.id} className="flex justify-between gap-4">
                  <span>{step.displayName}</span>
                  <span className="text-lime">
                    {step.unit === 'seconds' ? `${step.amount}s` : `${step.amount} reps`}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <div aria-hidden="true" className="space-y-3">
            <div className="h-3 w-24 bg-bone/20" />
            <div className="h-10 w-40 bg-bone/20" />
            <div className="h-4 w-full bg-bone/10" />
            <div className="h-4 w-3/4 bg-bone/10" />
          </div>
        )}

        <div className="flex flex-wrap items-end justify-between gap-4 border-t-2 border-bone/20 pt-4 font-mono text-[10px] uppercase tracking-widest">
          <span className="text-bone/60">
            {daily ? `Seed ${daily.seed}` : 'Same complex for everyone today'}
          </span>
          {daily && (
            <Link
              href={hasDatedPage ? `/kettlebell-wod/${daily.dateKey}` : '/kettlebell-wod'}
              className="inline-flex min-h-[44px] items-center gap-2 text-lime no-underline hover:underline"
            >
              Open &amp; share
              <ArrowRight className="h-3 w-3" aria-hidden="true" />
            </Link>
          )}
        </div>
      </div>
    </section>
  )
}
