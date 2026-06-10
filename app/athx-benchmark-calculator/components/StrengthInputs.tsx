import type { StrengthLifts } from '@/lib/athx/types'
import { inverseEpley } from '@/lib/athx/scoring'

interface Props {
  lifts: StrengthLifts
  onChange: (lifts: StrengthLifts) => void
}

function numOrEmpty(v: number): string {
  return v === 0 ? '' : String(v)
}

function parseKg(s: string): number {
  const n = parseFloat(s)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

export function StrengthInputs({ lifts, onChange }: Props) {
  const squatEst =
    lifts.squat.asRepMax === 1 && lifts.squat.value > 0 ? inverseEpley(lifts.squat.value, 3) : null
  const deadliftEst =
    lifts.deadlift.asRepMax === 1 && lifts.deadlift.value > 0
      ? inverseEpley(lifts.deadlift.value, 5)
      : null

  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-medium text-fg">Strength zone</legend>
      <p className="text-xs text-fg-muted">
        6-min strict press (1RM) · 6-min back squat (3RM) · 8-min deadlift (5RM)
      </p>

      {/* Strict press */}
      <div className="space-y-1">
        <label htmlFor="press-1rm" className="text-sm text-fg">
          Strict press 1RM (kg)
        </label>
        <input
          id="press-1rm"
          type="number"
          min={0}
          max={500}
          step={0.5}
          value={numOrEmpty(lifts.press1RM)}
          onChange={(e) => onChange({ ...lifts, press1RM: parseKg(e.target.value) })}
          placeholder="e.g. 60"
          className="h-11 w-32 rounded-none border-2 border-ink/40 bg-bone px-3 text-right text-fg placeholder:text-fg-muted focus:border-ink dark:border-bone/40 dark:bg-ink-2 dark:text-bone dark:focus:border-bone"
        />
      </div>

      {/* Back squat */}
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <label htmlFor="squat-value" className="text-sm text-fg">
            Back squat (kg)
          </label>
          <div className="flex gap-1 text-xs">
            {([1, 3] as const).map((rm) => (
              <button
                key={rm}
                type="button"
                onClick={() =>
                  onChange({ ...lifts, squat: { value: lifts.squat.value, asRepMax: rm } })
                }
                className={`rounded-none border px-2 py-0.5 font-medium ${
                  lifts.squat.asRepMax === rm
                    ? 'border-ink bg-ink text-bone dark:border-bone dark:bg-bone dark:text-ink'
                    : 'border-ink/30 text-fg-muted hover:border-ink dark:border-bone/30 dark:hover:border-bone'
                }`}
                aria-pressed={lifts.squat.asRepMax === rm}
              >
                {rm}RM
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <input
            id="squat-value"
            type="number"
            min={0}
            max={600}
            step={0.5}
            value={numOrEmpty(lifts.squat.value)}
            onChange={(e) =>
              onChange({ ...lifts, squat: { ...lifts.squat, value: parseKg(e.target.value) } })
            }
            placeholder={lifts.squat.asRepMax === 1 ? 'e.g. 110 (1RM)' : 'e.g. 100 (3RM)'}
            className="h-11 w-36 rounded-none border-2 border-ink/40 bg-bone px-3 text-right text-fg placeholder:text-fg-muted focus:border-ink dark:border-bone/40 dark:bg-ink-2 dark:text-bone dark:focus:border-bone"
          />
          {squatEst != null && (
            <span className="text-xs text-fg-muted">→ 3RM ≈ {squatEst.toFixed(1)} kg</span>
          )}
        </div>
      </div>

      {/* Deadlift */}
      <div className="space-y-1">
        <div className="flex items-center gap-3">
          <label htmlFor="deadlift-value" className="text-sm text-fg">
            Deadlift (kg)
          </label>
          <div className="flex gap-1 text-xs">
            {([1, 5] as const).map((rm) => (
              <button
                key={rm}
                type="button"
                onClick={() =>
                  onChange({
                    ...lifts,
                    deadlift: { value: lifts.deadlift.value, asRepMax: rm },
                  })
                }
                className={`rounded-none border px-2 py-0.5 font-medium ${
                  lifts.deadlift.asRepMax === rm
                    ? 'border-ink bg-ink text-bone dark:border-bone dark:bg-bone dark:text-ink'
                    : 'border-ink/30 text-fg-muted hover:border-ink dark:border-bone/30 dark:hover:border-bone'
                }`}
                aria-pressed={lifts.deadlift.asRepMax === rm}
              >
                {rm}RM
              </button>
            ))}
          </div>
        </div>
        <div className="flex items-baseline gap-2">
          <input
            id="deadlift-value"
            type="number"
            min={0}
            max={700}
            step={0.5}
            value={numOrEmpty(lifts.deadlift.value)}
            onChange={(e) =>
              onChange({
                ...lifts,
                deadlift: { ...lifts.deadlift, value: parseKg(e.target.value) },
              })
            }
            placeholder={lifts.deadlift.asRepMax === 1 ? 'e.g. 140 (1RM)' : 'e.g. 120 (5RM)'}
            className="h-11 w-36 rounded-none border-2 border-ink/40 bg-bone px-3 text-right text-fg placeholder:text-fg-muted focus:border-ink dark:border-bone/40 dark:bg-ink-2 dark:text-bone dark:focus:border-bone"
          />
          {deadliftEst != null && (
            <span className="text-xs text-fg-muted">→ 5RM ≈ {deadliftEst.toFixed(1)} kg</span>
          )}
        </div>
      </div>
    </fieldset>
  )
}
