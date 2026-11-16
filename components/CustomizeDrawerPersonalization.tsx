'use client'

import React from 'react'
import { TrendingUp } from 'lucide-react'

import { type UserPrefs } from '@/lib/userPrefs'
import { ChoiceChips, chipClass } from '@/components/ui/choice-chips'
import { FIELD_LABEL, OPTION_CARD, OPTION_CHECKBOX } from '@/components/ui/tool-panel'
import type { InjuryFlag, IntensityTier } from '@/types/workouts'

const INTENSITY_TIER_HELP = 'Filters exercises by difficulty. Any picks from everything.'

const INTENSITY_OPTIONS = [
  { value: '', label: 'Any' },
  { value: 'light', label: 'Light' },
  { value: 'medium', label: 'Medium' },
  { value: 'heavy', label: 'Heavy' },
]
const OVERLOAD_HELP =
  'Adds at least one rep or calorie to each movement in couplets and triplets. Other formats keep their fixed schemes.'
const BOOKEND_HELP = 'Adds a warm-up before and a cooldown after, matched to your focus.'

const INJURY_FLAGS: readonly InjuryFlag[] = ['knee', 'back', 'shoulder', 'wrist', 'ankle']

interface CustomizeDrawerPersonalizationProps {
  userPrefs: UserPrefs | null
  overloadOn: boolean
  bookendOn: boolean
  onSetIntensityTier: (tier: IntensityTier | undefined) => void
  onToggleInjury: (flag: InjuryFlag) => void
  onChangeOverload: (on: boolean) => void
  onChangeBookend: (on: boolean) => void
}

// Intensity tier, injury flags, progressive overload, and bookend toggles.
// Split out of CustomizeDrawerAdvanced to keep that component's line count down.
export const CustomizeDrawerPersonalization: React.FC<CustomizeDrawerPersonalizationProps> = ({
  userPrefs,
  overloadOn,
  bookendOn,
  onSetIntensityTier,
  onToggleInjury,
  onChangeOverload,
  onChangeBookend,
}) => {
  return (
    <div className="space-y-5">
      <ChoiceChips
        legend="Intensity"
        size="sm"
        options={INTENSITY_OPTIONS}
        value={userPrefs?.intensityTier ?? ''}
        onChange={(v) => onSetIntensityTier(v ? (v as IntensityTier) : undefined)}
        hint={INTENSITY_TIER_HELP}
      />

      <fieldset>
        <legend className={FIELD_LABEL}>Go easy on</legend>
        <div className="flex flex-wrap gap-2">
          {INJURY_FLAGS.map((flag) => {
            const active = userPrefs?.injuryFlags.includes(flag) ?? false
            return (
              <button
                key={flag}
                type="button"
                onClick={() => onToggleInjury(flag)}
                aria-pressed={active}
                aria-label={`Exclude movements that aggravate the ${flag}`}
                className={chipClass(active, 'sm')}
              >
                {flag}
              </button>
            )
          })}
        </div>
        <p className="mt-1 text-xs text-fg-muted">Leaves out movements that load these joints.</p>
      </fieldset>

      <fieldset>
        <legend className={FIELD_LABEL}>Extras</legend>
        <div className="grid gap-2 sm:grid-cols-2">
          <label className={OPTION_CARD}>
            <input
              type="checkbox"
              checked={overloadOn}
              onChange={(e) => onChangeOverload(e.target.checked)}
              className={OPTION_CHECKBOX}
            />
            <span>
              <span className="flex items-center gap-1 font-mono text-[11px] font-bold uppercase tracking-widest">
                <TrendingUp className="h-3 w-3" aria-hidden="true" /> Progressive overload
              </span>
              <span className="block text-xs opacity-75">{OVERLOAD_HELP}</span>
            </span>
          </label>
          <label className={OPTION_CARD}>
            <input
              type="checkbox"
              checked={bookendOn}
              onChange={(e) => onChangeBookend(e.target.checked)}
              className={OPTION_CHECKBOX}
            />
            <span>
              <span className="block font-mono text-[11px] font-bold uppercase tracking-widest">
                Warm-up + cooldown
              </span>
              <span className="block text-xs opacity-75">{BOOKEND_HELP}</span>
            </span>
          </label>
        </div>
      </fieldset>
    </div>
  )
}
