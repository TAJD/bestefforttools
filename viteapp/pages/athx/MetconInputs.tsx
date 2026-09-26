import { useState } from 'react'
import type { MetconRates, MetconSplits, MetconInputMode } from '@/lib/athx/types'
import { HelpTooltip } from '@/components/HelpTooltip'

interface MetconState {
  mode: MetconInputMode
  rates: MetconRates
  splits: MetconSplits
}

interface Props {
  metcon: MetconState
  onChange: (m: MetconState) => void
}

function NumInput({
  id,
  label,
  value,
  min,
  max,
  step,
  unit,
  onChange,
  note,
  helpText,
}: {
  id: string
  label: string
  value: number
  min: number
  max: number
  step?: number
  unit: string
  onChange: (v: number) => void
  note?: string
  helpText?: string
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
    const n = parseFloat(draft)
    if (!Number.isFinite(n)) {
      setDraft(String(value))
      return
    }
    const clamped = Math.min(max, Math.max(min, n))
    setDraft(String(clamped))
    if (clamped !== value) onChange(clamped)
  }

  return (
    <div className="space-y-0.5">
      <div className="flex items-center gap-1">
        <label htmlFor={id} className="text-xs text-fg">
          {label}
        </label>
        {helpText && <HelpTooltip content={helpText} />}
      </div>
      <div className="flex items-center gap-1.5">
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step ?? 1}
          value={draft}
          onFocus={() => setEditing(true)}
          onChange={(e) => {
            setEditing(true)
            setDraft(e.target.value)
            const n = parseFloat(e.target.value)
            if (Number.isFinite(n) && n >= min && n <= max) onChange(n)
          }}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit()
          }}
          className="h-11 w-20 rounded-none border-2 border-ink/40 bg-bone px-2 text-right text-sm text-fg focus:border-ink dark:border-bone/40 dark:bg-ink-2 dark:text-bone dark:focus:border-bone"
        />
        <span className="text-xs text-fg-muted">{unit}</span>
      </div>
      {note && <p className="text-xs text-warning-text">{note}</p>}
    </div>
  )
}

export function MetconInputs({ metcon, onChange }: Props) {
  const { mode, rates, splits } = metcon

  return (
    <fieldset className="space-y-4">
      <legend className="flex items-center gap-1 text-sm font-medium text-fg">
        MetCon X zone
        <HelpTooltip content="MetCon = metabolic conditioning: a timed, mixed-modal workout combining multiple exercises back to back." />
      </legend>
      <p className="text-xs text-fg-muted">25-min cap (1,500 s) · 7 stations</p>

      <div className="flex items-center gap-2">
        {(['rates', 'splits'] as MetconInputMode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => onChange({ ...metcon, mode: m })}
            className={`rounded-none border px-3 py-1.5 text-xs font-medium ${
              mode === m
                ? 'border-ink bg-ink text-bone dark:border-bone dark:bg-bone dark:text-ink'
                : 'border-ink/30 text-fg-muted hover:border-ink dark:border-bone/30 dark:hover:border-bone'
            }`}
            aria-pressed={mode === m}
          >
            {m === 'rates' ? 'Rates (estimated)' : 'Known splits'}
          </button>
        ))}
        <HelpTooltip content="Rates: enter your pace per station (e.g. cal/min) and we estimate total time. Known splits: enter the actual seconds each station took, for a more accurate total." />
      </div>

      {mode === 'rates' && (
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          <NumInput
            id="ski-rate"
            label="Ski-erg cal/min"
            value={rates.skiCalPerMin}
            min={1}
            max={60}
            unit="cal/min"
            onChange={(v) => onChange({ ...metcon, rates: { ...rates, skiCalPerMin: v } })}
          />
          <NumInput
            id="gtoh-rate"
            label="G2OH reps/min"
            value={rates.gtohRepsPerMin}
            min={1}
            max={60}
            unit="reps/min"
            helpText="G2OH = ground-to-overhead: any method of moving the bar from the floor to locked out overhead."
            onChange={(v) => onChange({ ...metcon, rates: { ...rates, gtohRepsPerMin: v } })}
          />
          <NumInput
            id="sandbag-sec"
            label="Sandbag carry (s)"
            value={rates.sandbagSec}
            min={10}
            max={600}
            unit="s"
            note="estimate"
            onChange={(v) => onChange({ ...metcon, rates: { ...rates, sandbagSec: v } })}
          />
          <NumInput
            id="box-rate"
            label="Box jump-overs reps/min"
            value={rates.boxRepsPerMin}
            min={1}
            max={60}
            unit="reps/min"
            onChange={(v) => onChange({ ...metcon, rates: { ...rates, boxRepsPerMin: v } })}
          />
          <NumInput
            id="lunge-sec"
            label="DB walking lunge (s)"
            value={rates.lungeSec}
            min={10}
            max={600}
            unit="s"
            note="estimate"
            onChange={(v) => onChange({ ...metcon, rates: { ...rates, lungeSec: v } })}
          />
          <NumInput
            id="burpee-sec"
            label="Burpee broad jump (s)"
            value={rates.burpeeSec}
            min={10}
            max={600}
            unit="s"
            note="estimate"
            onChange={(v) => onChange({ ...metcon, rates: { ...rates, burpeeSec: v } })}
          />
        </div>
      )}

      {mode === 'splits' && (
        <div className="grid grid-cols-2 gap-x-6 gap-y-3 sm:grid-cols-3">
          <NumInput
            id="s-ski1"
            label="Ski-erg 1 (s)"
            value={splits.ski1Sec}
            min={10}
            max={900}
            unit="s"
            onChange={(v) => onChange({ ...metcon, splits: { ...splits, ski1Sec: v } })}
          />
          <NumInput
            id="s-gtoh"
            label="G2OH (s)"
            value={splits.gtohSec}
            min={10}
            max={900}
            unit="s"
            helpText="G2OH = ground-to-overhead: any method of moving the bar from the floor to locked out overhead."
            onChange={(v) => onChange({ ...metcon, splits: { ...splits, gtohSec: v } })}
          />
          <NumInput
            id="s-sandbag"
            label="Sandbag carry (s)"
            value={splits.sandbagSec}
            min={10}
            max={900}
            unit="s"
            note="estimate"
            onChange={(v) => onChange({ ...metcon, splits: { ...splits, sandbagSec: v } })}
          />
          <NumInput
            id="s-box"
            label="Box jump-overs (s)"
            value={splits.boxSec}
            min={10}
            max={900}
            unit="s"
            onChange={(v) => onChange({ ...metcon, splits: { ...splits, boxSec: v } })}
          />
          <NumInput
            id="s-lunge"
            label="DB walking lunge (s)"
            value={splits.lungeSec}
            min={10}
            max={900}
            unit="s"
            note="estimate"
            onChange={(v) => onChange({ ...metcon, splits: { ...splits, lungeSec: v } })}
          />
          <NumInput
            id="s-burpee"
            label="Burpee broad jump (s)"
            value={splits.burpeeSec}
            min={10}
            max={900}
            unit="s"
            note="estimate"
            onChange={(v) => onChange({ ...metcon, splits: { ...splits, burpeeSec: v } })}
          />
          <NumInput
            id="s-ski2"
            label="Ski-erg 2 / closing (s)"
            value={splits.ski2Sec}
            min={10}
            max={900}
            unit="s"
            note="estimate"
            onChange={(v) => onChange({ ...metcon, splits: { ...splits, ski2Sec: v } })}
          />
        </div>
      )}
    </fieldset>
  )
}
