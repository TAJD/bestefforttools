import { useState } from 'react'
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
  const trimmed = input.trim()
  if (/^\d+$/.test(trimmed)) {
    const plain = parseInt(trimmed, 10)
    return plain > 0 ? plain : null
  }
  const match = trimmed.match(/^(\d+):(\d{1,2})$/)
  if (!match) return null
  const secs = parseInt(match[2], 10)
  if (secs >= 60) return null
  const total = parseInt(match[1], 10) * 60 + secs
  return total > 0 ? total : null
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
  const [draft, setDraft] = useState(String(value))
  const [editing, setEditing] = useState(false)

  const [syncedValue, setSyncedValue] = useState(value)
  if (!editing && value !== syncedValue) {
    setSyncedValue(value)
    setDraft(String(value))
  }

  const commit = () => {
    setEditing(false)
    const parsed = minSecToSec(draft)
    if (parsed === null) {
      setDraft(String(value))
      return
    }
    const clamped = Math.min(max, Math.max(min, parsed))
    setDraft(String(clamped))
    if (clamped !== value) onChange(clamped)
  }

  return (
    <div className="space-y-1">
      <label htmlFor={id} className="text-sm text-fg">
        {label}
      </label>
      <div className="flex items-center gap-2">
        <input
          id={id}
          type="text"
          inputMode="numeric"
          value={draft}
          onFocus={() => setEditing(true)}
          onChange={(e) => {
            setEditing(true)
            setDraft(e.target.value)
            const parsed = minSecToSec(e.target.value)
            if (parsed !== null && parsed >= min && parsed <= max) onChange(parsed)
          }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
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
