import type { MetconRates, MetconSplits, MetconInputMode } from '@/lib/athx/types'
import { HelpTooltip } from '@/components/HelpTooltip'
import { ChoiceChips } from '@/components/ui/choice-chips'
import { NumberField } from '@/components/ui/number-field'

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
  return (
    <div>
      <NumberField
        id={id}
        label={label}
        unit={unit}
        min={min}
        max={max}
        step={step ?? 1}
        live
        value={value}
        onChange={onChange}
        labelAside={helpText ? <HelpTooltip content={helpText} /> : undefined}
        inputClassName="w-20 text-right text-base"
      />
      {note && <p className="mt-1 text-xs text-warning-text">{note}</p>}
    </div>
  )
}

export function MetconInputs({ metcon, onChange }: Props) {
  const { mode, rates, splits } = metcon

  return (
    <fieldset className="space-y-4">
      <legend className="flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-widest text-fg">
        MetCon X zone
        <HelpTooltip content="MetCon = metabolic conditioning: a timed, mixed-modal workout combining multiple exercises back to back." />
      </legend>
      <p className="text-xs text-fg-muted">25-min cap (1,500 s) · 7 stations</p>

      <div className="flex items-end gap-2">
        <ChoiceChips
          legend="Input mode"
          hideLegend
          size="sm"
          options={[
            { value: 'rates', label: 'Rates (estimated)' },
            { value: 'splits', label: 'Known splits' },
          ]}
          value={mode}
          onChange={(m: MetconInputMode) => onChange({ ...metcon, mode: m })}
        />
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
