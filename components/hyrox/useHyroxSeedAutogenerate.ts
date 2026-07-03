'use client'

import { useEffect, useRef, useState } from 'react'

/** Seed + pendingSeed state shared by all Hyrox modals' generate flow. */
export function useHyroxSeedState(initialSeed?: string) {
  const [seed, setSeed] = useState<string | null>(null)
  const [pendingSeed, setPendingSeed] = useState<string | null>(initialSeed ?? null)
  return { seed, setSeed, pendingSeed, setPendingSeed }
}

/** Auto-fires `generate` once when arriving from a seed share link. */
export function useAutogenerateFromSeed(
  isOpen: boolean,
  initialSeed: string | undefined,
  generate: () => void
) {
  const firedRef = useRef(false)

  useEffect(() => {
    if (!isOpen || !initialSeed || firedRef.current) return
    firedRef.current = true
    generate()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, initialSeed])
}
