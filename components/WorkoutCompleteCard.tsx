import type { ReactNode } from 'react'

export const formatElapsed = (seconds: number) =>
  `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`

export function WorkoutCompleteCard({
  stats,
  children,
}: {
  stats: [string, string][]
  children?: ReactNode
}) {
  return (
    <div
      role="status"
      className="mt-4 border-2 border-ink bg-surface-2 p-4 text-fg dark:border-lime dark:bg-ink"
    >
      <p className="font-display text-2xl tracking-wide">Workout complete</p>
      <dl className="mt-2 flex flex-wrap gap-x-8 gap-y-2 text-sm">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt className="text-fg-muted">{label}</dt>
            <dd className="font-display text-xl tracking-wide">{value}</dd>
          </div>
        ))}
      </dl>
      {children && <p className="mt-2 text-sm font-medium">{children}</p>}
    </div>
  )
}
