'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { Suspense, useEffect, useRef } from 'react'

// Tracks SPA soft-navigations for GoatCounter.
// Strategy: count.js handles the initial hard-load automatically (no_onload is
// NOT set), so we skip the very first render with a ref and only fire on
// subsequent pathname/search changes to avoid double-counting.
function GoatCounterInner() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const isFirstRender = useRef(true)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }

    const gc = (window as unknown as { goatcounter?: { count: (opts: { path: string }) => void } })
      .goatcounter
    if (!gc) return

    gc.count({ path: pathname + (searchParams.toString() ? '?' + searchParams.toString() : '') })
  }, [pathname, searchParams])

  return null
}

// useSearchParams requires a Suspense boundary — wrap here so callers don't
// need to think about it.
export function GoatCounterTracker() {
  return (
    <Suspense fallback={null}>
      <GoatCounterInner />
    </Suspense>
  )
}
