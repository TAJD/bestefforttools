import type { Division, Gender } from '@/lib/athx/types'

interface Props {
  division: Division
  gender: Gender
  onDivisionChange: (d: Division) => void
  onGenderChange: (g: Gender) => void
}

export function DivisionToggle({ division, gender, onDivisionChange, onGenderChange }: Props) {
  return (
    <div className="flex flex-wrap gap-6">
      <fieldset className="space-y-1">
        <legend className="text-sm font-medium text-fg">Division</legend>
        <div className="flex gap-2">
          {(['individual', 'pro'] as Division[]).map((d) => (
            <button
              key={d}
              type="button"
              onClick={() => onDivisionChange(d)}
              className={`min-h-[44px] rounded-none border-2 px-4 py-2 text-sm font-medium transition-colors ${
                division === d
                  ? 'border-ink bg-ink text-bone dark:border-bone dark:bg-bone dark:text-ink'
                  : 'border-ink/30 bg-bone text-fg hover:border-ink dark:border-bone/30 dark:bg-ink-2 dark:text-bone dark:hover:border-bone'
              }`}
              aria-pressed={division === d}
            >
              {d === 'individual' ? 'Individual' : 'Pro'}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-1">
        <legend className="text-sm font-medium text-fg">Gender</legend>
        <div className="flex gap-2">
          {(['M', 'F'] as Gender[]).map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => onGenderChange(g)}
              className={`min-h-[44px] rounded-none border-2 px-4 py-2 text-sm font-medium transition-colors ${
                gender === g
                  ? 'border-ink bg-ink text-bone dark:border-bone dark:bg-bone dark:text-ink'
                  : 'border-ink/30 bg-bone text-fg hover:border-ink dark:border-bone/30 dark:bg-ink-2 dark:text-bone dark:hover:border-bone'
              }`}
              aria-pressed={gender === g}
            >
              {g === 'M' ? 'Male' : 'Female'}
            </button>
          ))}
        </div>
        <p className="text-xs text-fg-muted">Affects ski-erg cal targets</p>
      </fieldset>
    </div>
  )
}
