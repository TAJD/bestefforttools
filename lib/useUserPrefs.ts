import { useCallback, useEffect, useState } from 'react'

import {
  loadPrefs,
  setInjuryFlags as savePrefsInjuryFlags,
  setIntensityTier as savePrefsIntensityTier,
  toggleBanned as toggleBannedPref,
  toggleFavorite as toggleFavoritePref,
  type UserPrefs,
} from '@/lib/userPrefs'
import type { InjuryFlag, IntensityTier } from '@/types/workouts'

// Owns the persisted user-prefs object (favorites, banned exercises,
// injury flags, intensity tier) and the four action handlers that mutate
// it. Hydrates from localStorage on mount.
export function useUserPrefs() {
  const [userPrefs, setUserPrefs] = useState<UserPrefs | null>(null)

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setUserPrefs(loadPrefs())
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [])

  const toggleFavoriteExercise = useCallback((name: string) => {
    setUserPrefs(toggleFavoritePref(name))
  }, [])

  const toggleBannedExercise = useCallback((name: string) => {
    setUserPrefs(toggleBannedPref(name))
  }, [])

  const setIntensityTier = useCallback((tier: IntensityTier | undefined) => {
    setUserPrefs(savePrefsIntensityTier(tier))
  }, [])

  const toggleInjury = useCallback((flag: InjuryFlag) => {
    setUserPrefs((prev) => {
      if (!prev) return prev
      const has = prev.injuryFlags.includes(flag)
      const next = has ? prev.injuryFlags.filter((f) => f !== flag) : [...prev.injuryFlags, flag]
      return savePrefsInjuryFlags(next)
    })
  }, [])

  return {
    userPrefs,
    toggleFavoriteExercise,
    toggleBannedExercise,
    setIntensityTier,
    toggleInjury,
  }
}
