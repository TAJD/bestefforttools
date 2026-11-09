import { ChoiceChips } from '@/components/ui/choice-chips'
import { NumberField } from '@/components/ui/number-field'
import type { StrengthLifts } from '@/lib/athx/types'
import { inverseEpley } from '@/lib/athx/scoring'

interface Props {
  lifts: StrengthLifts
  onChange: (lifts: StrengthLifts) => void
}

function Estimate({ text }: { text: string | null }) {
  return text ? <p className="mt-1 text-xs text-fg-muted">{text}</p> : null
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
      <legend className="font-mono text-xs font-bold uppercase tracking-widest text-fg">
        Strength zone
      </legend>
      <p className="text-xs text-fg-muted">
        6-min strict press (1RM) · 6-min back squat (3RM) · 8-min deadlift (5RM)
      </p>

      <div className="grid gap-5">
        <NumberField
          id="press-1rm"
          label="Strict press 1RM"
          unit="kg"
          min={0}
          max={500}
          step={0.5}
          emptyValue={0}
          live
          placeholder="e.g. 60"
          inputClassName="w-32"
          value={lifts.press1RM}
          onChange={(press1RM) => onChange({ ...lifts, press1RM })}
        />

        <div>
          <NumberField
            id="squat-value"
            label="Back squat"
            unit="kg"
            min={0}
            max={600}
            step={0.5}
            emptyValue={0}
            live
            placeholder={lifts.squat.asRepMax === 1 ? 'e.g. 110' : 'e.g. 100'}
            inputClassName="w-32"
            value={lifts.squat.value}
            onChange={(value) => onChange({ ...lifts, squat: { ...lifts.squat, value } })}
            trailing={
              <ChoiceChips
                legend="Back squat rep max"
                hideLegend
                size="sm"
                options={[
                  { value: 1, label: '1RM' },
                  { value: 3, label: '3RM' },
                ]}
                value={lifts.squat.asRepMax}
                onChange={(rm) =>
                  onChange({ ...lifts, squat: { value: lifts.squat.value, asRepMax: rm } })
                }
              />
            }
          />
          <Estimate text={squatEst != null ? `3RM ≈ ${squatEst.toFixed(1)} kg` : null} />
        </div>

        <div>
          <NumberField
            id="deadlift-value"
            label="Deadlift"
            unit="kg"
            min={0}
            max={700}
            step={0.5}
            emptyValue={0}
            live
            placeholder={lifts.deadlift.asRepMax === 1 ? 'e.g. 140' : 'e.g. 120'}
            inputClassName="w-32"
            value={lifts.deadlift.value}
            onChange={(value) => onChange({ ...lifts, deadlift: { ...lifts.deadlift, value } })}
            trailing={
              <ChoiceChips
                legend="Deadlift rep max"
                hideLegend
                size="sm"
                options={[
                  { value: 1, label: '1RM' },
                  { value: 5, label: '5RM' },
                ]}
                value={lifts.deadlift.asRepMax}
                onChange={(rm) =>
                  onChange({ ...lifts, deadlift: { value: lifts.deadlift.value, asRepMax: rm } })
                }
              />
            }
          />
          <Estimate text={deadliftEst != null ? `5RM ≈ ${deadliftEst.toFixed(1)} kg` : null} />
        </div>
      </div>
    </fieldset>
  )
}
