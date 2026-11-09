import { NumberField } from '@/components/ui/number-field'
import { FIELD_LABEL } from '@/components/ui/tool-panel'
import type { EnduranceInputs as EnduranceInputsType } from '@/lib/athx/types'

interface Props {
  endurance: EnduranceInputsType
  onChange: (e: EnduranceInputsType) => void
}

function PaceInput({
  id,
  label,
  per,
  value,
  min,
  max,
  onChange,
}: {
  id: string
  label: string
  per: string
  value: number
  min: number
  max: number
  onChange: (v: number) => void
}) {
  const minutes = Math.floor(value / 60)
  const seconds = value % 60
  const set = (m: number, s: number) => onChange(Math.min(max, Math.max(min, m * 60 + s)))

  return (
    <fieldset>
      <legend className={FIELD_LABEL}>
        {label} <span className="normal-case tracking-normal">per {per}</span>
      </legend>
      <div className="flex items-start gap-3">
        <NumberField
          id={`${id}-min`}
          label={`${label} minutes`}
          hideLabel
          unit="min"
          min={Math.floor(min / 60)}
          max={Math.floor(max / 60)}
          value={minutes}
          onChange={(m) => set(m, seconds)}
          live
          inputClassName="w-16 text-center"
        />
        <NumberField
          id={`${id}-sec`}
          label={`${label} seconds`}
          hideLabel
          unit="sec"
          min={0}
          max={59}
          pad={2}
          value={seconds}
          onChange={(s) => set(minutes, s)}
          live
          inputClassName="w-16 text-center"
        />
      </div>
    </fieldset>
  )
}

export function EnduranceInputs({ endurance, onChange }: Props) {
  return (
    <fieldset className="space-y-4">
      <legend className="font-mono text-xs font-bold uppercase tracking-widest text-fg">
        Endurance zone
      </legend>
      <p className="text-xs text-fg-muted">
        22 min · alternating run / row · switching every 750 m (individual) or 1,000 m (pro) ·
        run-first (confirmed)
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        <PaceInput
          id="run-pace"
          label="Run pace"
          per="km"
          value={endurance.runPaceSecPerKm}
          min={120}
          max={1800}
          onChange={(v) => onChange({ ...endurance, runPaceSecPerKm: v })}
        />
        <PaceInput
          id="row-pace"
          label="Row pace"
          per="500 m"
          value={endurance.rowPaceSecPer500}
          min={60}
          max={600}
          onChange={(v) => onChange({ ...endurance, rowPaceSecPer500: v })}
        />
      </div>
    </fieldset>
  )
}
