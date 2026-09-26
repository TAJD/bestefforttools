'use client'

import { useCallback, useEffect, useState } from 'react'

/**
 * Persist React state to localStorage. SSR-safe: reads happen in an effect so the
 * first render matches the server output.
 */
export function useLocalStorage<T>(
  key: string,
  initial: T,
  parse?: (raw: unknown) => T
): [T, (value: T | ((prev: T) => T)) => void] {
  const [value, setValue] = useState<T>(initial)
  const [hydrated, setHydrated] = useState(false)

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(key)
      if (raw !== null) {
        // Bridging external storage into React state — legitimate effect use.
        /* eslint-disable react-hooks/set-state-in-effect */
        setValue(parse ? parse(JSON.parse(raw)) : (JSON.parse(raw) as T))
        /* eslint-enable react-hooks/set-state-in-effect */
      }
    } catch {
      // Ignore read/parse failures — fall back to initial value.
    }
    setHydrated(true)
  }, [key, parse])

  useEffect(() => {
    if (!hydrated) return
    try {
      window.localStorage.setItem(key, JSON.stringify(value))
    } catch {
      // Storage may be full or disabled (private mode). Silently ignore.
    }
  }, [key, value, hydrated])

  const update = useCallback((next: T | ((prev: T) => T)) => {
    setValue((prev) => (typeof next === 'function' ? (next as (p: T) => T)(prev) : next))
  }, [])

  return [value, update]
}
