'use client'

import React from 'react'
import { Share2 } from 'lucide-react'

import { type UserPrefs } from '@/lib/userPrefs'
import { CustomizeDrawerEmomFields } from '@/components/CustomizeDrawerEmomFields'
import { CustomizeDrawerFormatFields } from '@/components/CustomizeDrawerFormatFields'
import { CustomizeDrawerPersonalization } from '@/components/CustomizeDrawerPersonalization'
import type {
  EmomMode,
  FormatOptions,
  InjuryFlag,
  IntensityTier,
  WorkoutType,
} from '@/types/workouts'
import { Button } from '@/components/ui/button'

interface CustomizeDrawerAdvancedProps {
  type: WorkoutType
  emomMode: EmomMode
  emomInterval: number
  emomTotal: number
  formatOptions?: FormatOptions
  onChangeFormatOptions: (patch: FormatOptions) => void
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
// Split out of CustomizeDrawer to keep that component's cyclomatic complexity down.
export const CustomizeDrawerAdvanced: React.FC<CustomizeDrawerAdvancedProps> = ({
  type,
  emomMode,
  emomInterval,
  emomTotal,
  formatOptions,
  onChangeFormatOptions,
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

      <CustomizeDrawerFormatFields
        type={type}
        formatOptions={formatOptions}
        onChange={onChangeFormatOptions}
      />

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
        <Button
          type="button"
          variant="outline"
          onClick={onCopySetupLink}
          aria-label="Copy settings-only share link"
          title="Recipient gets the same focus, type and equipment, and rolls their own workout."
          className="min-h-[44px]"
        >
          <Share2 aria-hidden="true" />
          Copy settings link
        </Button>
        <p className="mt-1 text-xs text-fg-muted">
          Shares this configuration only — recipient generates their own workout. To share the exact
          workout you see, use the Share button after generating.
        </p>
        {shareStatus && (
          <div className="mt-2 break-all text-sm text-ink dark:text-lime" role="status">
            {shareStatus}
          </div>
        )}
      </div>
    </>
  )
}
