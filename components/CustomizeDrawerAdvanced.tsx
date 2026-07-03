'use client'

import React from 'react'
import { Share2 } from 'lucide-react'

import { type UserPrefs } from '@/lib/userPrefs'
import { CustomizeDrawerEmomFields } from '@/components/CustomizeDrawerEmomFields'
import { CustomizeDrawerPersonalization } from '@/components/CustomizeDrawerPersonalization'
import type { EmomMode, InjuryFlag, IntensityTier, WorkoutType } from '@/types/workouts'

interface CustomizeDrawerAdvancedProps {
  type: WorkoutType
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
  userPrefs: UserPrefs | null
  overloadOn: boolean
  bookendOn: boolean
  shareStatus: string | null
  onChangeEmomMode: (v: EmomMode) => void
  onChangeEmomInterval: (v: number) => void
  onChangeEmomTotal: (v: number) => void
  onSetIntensityTier: (tier: IntensityTier | undefined) => void
  onToggleInjury: (flag: InjuryFlag) => void
  onChangeOverload: (on: boolean) => void
  onChangeBookend: (on: boolean) => void
  onCopySetupLink: () => void
}

// The advanced settings a returning user reaches for less often — EMOM
// interval/total, personalization, and the settings-only share link.
// Split out of CustomizeDrawer so that component's cyclomatic complexity
// stays under cofferdam's threshold.
export const CustomizeDrawerAdvanced: React.FC<CustomizeDrawerAdvancedProps> = ({
  type,
  emomMode,
  emomInterval,
  emomTotal,
  userPrefs,
  overloadOn,
  bookendOn,
  shareStatus,
  onChangeEmomMode,
  onChangeEmomInterval,
  onChangeEmomTotal,
  onSetIntensityTier,
  onToggleInjury,
  onChangeOverload,
  onChangeBookend,
  onCopySetupLink,
}) => {
  return (
    <>
      {type === 'emom' && (
        <CustomizeDrawerEmomFields
          emomMode={emomMode}
          emomInterval={emomInterval}
          emomTotal={emomTotal}
          onChangeEmomMode={onChangeEmomMode}
          onChangeEmomInterval={onChangeEmomInterval}
          onChangeEmomTotal={onChangeEmomTotal}
        />
      )}

      <CustomizeDrawerPersonalization
        userPrefs={userPrefs}
        overloadOn={overloadOn}
        bookendOn={bookendOn}
        onSetIntensityTier={onSetIntensityTier}
        onToggleInjury={onToggleInjury}
        onChangeOverload={onChangeOverload}
        onChangeBookend={onChangeBookend}
      />

      <div className="border-t-2 border-ink pt-4 dark:border-bone">
        <button
          type="button"
          onClick={onCopySetupLink}
          aria-label="Copy settings-only share link"
          title={
            'Copy a settings-only link — recipient lands on the same focus/type/equipment ' +
            'and rolls their own workout. Use the Share button on a generated workout to ' +
            'reproduce that exact workout instead.'
          }
          className={
            'border-paynes text-paynes hover:bg-paynes hover:text-powder focus:ring-paynes ' +
            'inline-flex min-h-[44px] items-center gap-2 rounded-none border px-3 py-2 text-sm' +
            'focus:outline-none focus:ring-2 focus:ring-offset-2'
          }
        >
          <Share2 className="h-4 w-4" aria-hidden="true" />
          Copy settings link
        </button>
        <p className="mt-1 text-xs text-fg-muted">
          Shares this configuration only — recipient generates their own workout. To share the exact
          workout you see, use the Share button after generating.
        </p>
        {shareStatus && (
          <div className="text-verdigris dark:text-celeste mt-2 break-all text-sm" role="status">
            {shareStatus}
          </div>
        )}
      </div>
    </>
  )
}
