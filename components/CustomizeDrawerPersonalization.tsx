'use client'

import React from 'react'
import { TrendingUp } from 'lucide-react'

import { type UserPrefs } from '@/lib/userPrefs'
import { HelpTooltip } from '@/components/HelpTooltip'
import type { InjuryFlag, IntensityTier } from '@/types/workouts'

const INTENSITY_TIER_HELP =
  'Filters the exercise pool by difficulty — Light, Medium, or Heavy. Leave on Any to let ' +
  'the generator pick from everything.'
const OVERLOAD_HELP =
  'Bumps generated rep/calorie counts up 2.5%, so repeated re-rolls trend harder over time ' +
  'instead of staying flat.'
const BOOKEND_HELP =
  "Adds a focus-specific warm-up before the workout and a cooldown after — it's structure, " +
  'not extra work movements.'

const INJURY_FLAGS: readonly InjuryFlag[] = ['knee', 'back', 'shoulder', 'wrist']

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
// Split out of CustomizeDrawerAdvanced to keep that component's line count
// under cofferdam's Readability.MaxFunctionLength threshold.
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
    <div className="space-y-3 border-t-2 border-ink pt-4 dark:border-bone">
      <div className="text-paynes mb-1 text-sm font-medium dark:text-bone">Personalization</div>

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="mb-1 flex items-center gap-1">
            <label
              htmlFor="intensity-tier"
              className="block font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted"
            >
              Intensity tier
            </label>
            <HelpTooltip content={INTENSITY_TIER_HELP} />
          </div>
          <select
            id="intensity-tier"
            value={userPrefs?.intensityTier ?? ''}
            onChange={(e) =>
              onSetIntensityTier(e.target.value ? (e.target.value as IntensityTier) : undefined)
            }
            className="h-10 w-full border-2 border-ink bg-bone px-2 text-sm text-fg dark:border-bone dark:bg-ink-2"
          >
            <option value="">Any</option>
            <option value="light">Light</option>
            <option value="medium">Medium</option>
            <option value="heavy">Heavy</option>
          </select>
        </div>

        <div>
          <span className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-widest text-fg-muted">
            Injury flags
          </span>
          <div className="flex flex-wrap gap-2">
            {INJURY_FLAGS.map((flag) => {
              const active = userPrefs?.injuryFlags.includes(flag) ?? false
              return (
                <button
                  key={flag}
                  type="button"
                  onClick={() => onToggleInjury(flag)}
                  aria-pressed={active}
                  className={`min-h-[36px] border-2 px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest ${
                    active
                      ? 'border-ink bg-danger text-bone dark:border-bone'
                      : 'border-ink bg-bone text-fg hover:bg-ink hover:text-bone dark:border-bone dark:bg-ink-2 dark:text-bone'
                  }`}
                  aria-label={`Exclude movements that aggravate the ${flag}`}
                >
                  {flag}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-1 pt-2">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={overloadOn}
            onChange={(e) => onChangeOverload(e.target.checked)}
            className="h-4 w-4 accent-current"
          />
          <span className="inline-flex items-center gap-1 text-sm text-fg">
            <TrendingUp className="h-4 w-4" aria-hidden="true" /> Progressive overload (+2.5%)
          </span>
        </label>
        <HelpTooltip content={OVERLOAD_HELP} />
      </div>

      <div className="flex items-center gap-1 pt-2">
        <label className="flex cursor-pointer items-center gap-2">
          <input
            type="checkbox"
            checked={bookendOn}
            onChange={(e) => onChangeBookend(e.target.checked)}
            className="h-4 w-4 accent-current"
          />
          <span className="text-sm text-fg">Include warm-up + cooldown</span>
        </label>
        <HelpTooltip content={BOOKEND_HELP} />
      </div>
    </div>
  )
}
