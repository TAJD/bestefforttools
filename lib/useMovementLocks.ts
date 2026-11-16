import { useCallback, useEffect, useState } from 'react'

import type { Equipment, WorkoutFocus, WorkoutType } from '@/types/workouts'

// Tracks which movement rows the user has pinned for re-roll. Pins are
// invalidated whenever the workout config changes (focus/type/time/equipment)
// because the pinned exercises may no longer be eligible.
export function useMovementLocks(
  focus: WorkoutFocus,
  type: WorkoutType,
  targetTime: number,
  selectedEquipment: Equipment[]
) {
  const [lockedIndices, setLockedIndices] = useState<Set<number>>(new Set())

  const togglePin = useCallback((index: number) => {
    setLockedIndices((prev) => {
      const next = new Set(prev)
      if (next.has(index)) next.delete(index)
      else next.add(index)
      return next
    })
  }, [])

  // Replacing a pinned movement implicitly unpins it.
  const unpin = useCallback((index: number) => {
    setLockedIndices((prev) => {
      if (!prev.has(index)) return prev
      const next = new Set(prev)
      next.delete(index)
      return next
    })
  }, [])

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setLockedIndices(new Set())
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [focus, type, targetTime, selectedEquipment])

  const clearPins = useCallback(() => setLockedIndices(new Set()), [])

  return { lockedIndices, togglePin, unpin, clearPins }
}
