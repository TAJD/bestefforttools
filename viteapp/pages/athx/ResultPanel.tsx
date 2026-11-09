import type { StrengthBreakdown, MetconResult } from '@/lib/athx/scoring'
import type { Division, Gender } from '@/lib/athx/types'
import { SKI_CALS } from '@/lib/athx/format-2026'
import { HelpTooltip } from '@/components/HelpTooltip'

function formatDuration(seconds: number): string {
  const s = Math.round(seconds)
  const m = Math.floor(s / 60)
  const sec = s % 60
  return `${m}:${String(sec).padStart(2, '0')}`
}

interface Props {
  strength: StrengthBreakdown | null
  enduranceMetres: number | null
  metcon: MetconResult | null
  division: Division
  gender: Gender
}

export function ResultPanel({ strength, enduranceMetres, metcon, division, gender }: Props) {
  const hasAny = strength != null || enduranceMetres != null || metcon != null

  if (!hasAny) {
    return (
      <div className="border-2 border-dashed border-ink p-5 text-sm text-fg-muted dark:border-bone">
        <p className="mb-1 font-mono text-xs font-bold uppercase tracking-widest text-fg">Scores</p>
        Enter your numbers to see your scores.
      </div>
    )
  }

  return (
    <section aria-label="Benchmark scores" className="space-y-5">
      <h2 className="mb-0 font-mono text-xs font-bold uppercase tracking-widest text-fg">
        Your scores
      </h2>

      <div className="rounded-none border-2 border-ink bg-surface-2 dark:border-bone dark:bg-ink-2">
        <div className="border-b border-ink/20 px-4 py-3 dark:border-bone/20">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-medium text-fg dark:text-bone">Strength zone</h3>
            {strength != null && (
              <span className="font-mono text-lg font-bold text-fg dark:text-bone">
                {strength.total.toFixed(1)} kg
              </span>
            )}
          </div>
        </div>
        {strength != null && (
          <div className="divide-y divide-ink/10 px-4 dark:divide-bone/10">
            <LiftRow label="Strict press 1RM" load={strength.pressLoad} reps={1} />
            <LiftRow label="Back squat (3RM load)" load={strength.squatLoad} reps={3} />
            <LiftRow label="Deadlift (5RM load)" load={strength.deadliftLoad} reps={5} />
            <div className="py-2">
              <p className="text-xs text-fg-muted">
                Total = sum of heaviest bar per lift (loads mode, not tonnage).
              </p>
            </div>
          </div>
        )}
        <div className="border-t border-warning bg-warning px-4 py-2 text-xs text-warning-text">
          ⚠ Scoring interpretation unverified — the &ldquo;total weight lifted&rdquo; formula is
          based on public information, not an official ATHX source.
        </div>
      </div>

      <div className="rounded-none border-2 border-ink bg-surface-2 dark:border-bone dark:bg-ink-2">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-fg dark:text-bone">Endurance zone</h3>
              <p className="text-xs text-fg-muted">
                22 min alternating run / row · {division === 'pro' ? '1,000 m' : '750 m'} switch
              </p>
            </div>
            {enduranceMetres != null && (
              <span className="font-mono text-lg font-bold text-fg dark:text-bone">
                {(enduranceMetres / 1000).toFixed(3)} km
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="rounded-none border-2 border-ink bg-surface-2 dark:border-bone dark:bg-ink-2">
        <div className="px-4 py-3">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium text-fg dark:text-bone">MetCon X zone</h3>
              <p className="text-xs text-fg-muted">
                25-min cap · ski-erg {SKI_CALS[gender]} cal ({gender})
              </p>
            </div>
            {metcon != null && (
              <div className="text-right">
                <span className="font-mono text-lg font-bold text-fg dark:text-bone">
                  {formatDuration(metcon.seconds)}
                </span>
                {metcon.capped && <p className="text-xs text-warning-text">capped at 25:00</p>}
              </div>
            )}
          </div>
        </div>
        <div className="border-t border-warning bg-warning px-4 py-2 text-xs text-warning-text">
          ⚠ Station 7 (closing ski erg) and lunge / burpee reps are estimates — verify against{' '}
          <a
            href="https://athxgames.com/workouts/2026"
            rel="nofollow noopener noreferrer"
            target="_blank"
            className="underline"
          >
            athxgames.com/workouts/2026
          </a>{' '}
          before competing.
        </div>
      </div>

      <div className="flex items-start gap-1 text-xs text-fg-muted">
        <span>
          ATHX ranks athletes by rank-sum across all three zones (lower = better). Rank-sum is
          strongly corroborated by leaderboard data but has not been stated verbatim on the official
          site.
        </span>
        <HelpTooltip content="Rank-sum: your placing (rank) in each zone is added up across all three zones. The athlete with the lowest total wins — you don't need the best raw score in every zone." />
      </div>
    </section>
  )
}

function LiftRow({ label, load, reps }: { label: string; load: number; reps: number }) {
  return (
    <div className="flex items-center justify-between py-2">
      <span className="text-sm text-fg dark:text-bone">
        {label}
        <span className="ml-1 text-xs text-fg-muted">
          ({reps} rep{reps > 1 ? 's' : ''})
        </span>
      </span>
      <span className="font-mono text-sm text-fg dark:text-bone">
        {load > 0 ? `${load.toFixed(1)} kg` : <span className="text-fg-muted">Not entered</span>}
      </span>
    </div>
  )
}
