import { ChoiceChips } from '@/components/ui/choice-chips'
import type { Division, Gender } from '@/lib/athx/types'

interface Props {
  division: Division
  gender: Gender
  onDivisionChange: (d: Division) => void
  onGenderChange: (g: Gender) => void
}

const DIVISION_OPTIONS = [
  { value: 'individual', label: 'Individual' },
  { value: 'pro', label: 'Pro' },
] as const

const GENDER_OPTIONS = [
  { value: 'M', label: 'Male' },
  { value: 'F', label: 'Female' },
] as const

export function DivisionToggle({ division, gender, onDivisionChange, onGenderChange }: Props) {
  return (
    <div className="flex flex-wrap gap-6">
      <ChoiceChips
        legend="Division"
        options={DIVISION_OPTIONS}
        value={division}
        onChange={onDivisionChange}
      />
      <ChoiceChips
        legend="Gender"
        options={GENDER_OPTIONS}
        value={gender}
        onChange={onGenderChange}
        hint="Affects ski-erg cal targets"
      />
    </div>
  )
}
