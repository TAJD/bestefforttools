import type { EnduranceInputs as EnduranceInputsType } from '@/lib/athx/types'

interface Props {
  endurance: EnduranceInputsType
  onChange: (e: EnduranceInputsType) => void
}

function secToMinSec(totalSec: number): string {
  const m = Math.floor(totalSec / 60)
  const s = totalSec % 60
  return `${m}:${String(s).padStart(2, '0')}`
}

function minSecToSec(input: string): number | null {
  const plain = Number(input)
  if (Number.isFinite(plain) && plain > 0) return Math.round(plain)
  const match = input.match(/^(\d+):(\d{1,2})$/)
  if (!match) return null
  const sec = parseInt(match[1]) * 60 + parseInt(match[2])
  return sec > 0 ? sec : null
}

function PaceInput({
  id,
  label,
  unit,
  value,
  min,
  max,
  onChange,
}: {
  id: string
  label: string
  unit: string
  value: number
  min: number
  max: number
  onChange: (v: number) => void
}) {
  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm text-fg">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const raw = e.target.value
            const parsed = minSecToSec(raw) ?? parseInt(raw)
            if (Number.isFinite(parsed) && parsed >= min && parsed <= max) onChange(parsed)
          }}
          className="h-11 w-24 rounded-none border-2 border-ink/40 bg-bone px-3 text-right text-fg focus:border-ink dark:border-bone/40 dark:bg-ink-2 dark:text-bone dark:focus:border-bone"
          aria-label={`${label} in seconds`}
        />
        <span className="text-sm text-fg-muted">{unit}</span>
        <span className="text-xs text-fg-muted">({secToMinSec(value)} min)</span>
      </div>
    </div>
  )
}

export function EnduranceInputs({ endurance, onChange }: Props) {
  return (
    <fieldset className="space-y-4">
      <legend className="text-sm font-medium text-fg">Endurance zone</legend>
      <p className="text-xs text-fg-muted">
        22 min · alternating run / row · switching every 750 m (individual) or 1,000 m (pro) ·
        run-first (confirmed)
      </p>

      <PaceInput
        id="run-pace"
        label="Run pace (s/km)"
        unit="s/km"
        value={endurance.runPaceSecPerKm}
        min={120}
        max={1800}
        onChange={(v) => onChange({ ...endurance, runPaceSecPerKm: v })}
      />

      <PaceInput
        id="row-pace"
        label="Row pace (s/500 m)"
        unit="s/500m"
        value={endurance.rowPaceSecPer500}
        min={60}
        max={600}
        onChange={(v) => onChange({ ...endurance, rowPaceSecPer500: v })}
      />
    </fieldset>
  )
}
