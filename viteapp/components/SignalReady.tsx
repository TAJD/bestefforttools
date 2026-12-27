import { startTransition, useEffect, useState, type ReactNode } from 'react'

declare global {
  interface Window {
    __appReady?: (ready: boolean) => void
  }
}

export function SignalReady({ children }: { children: ReactNode }) {
  const [settled, setSettled] = useState(false)
  // A transition commits after the updates queued by mount effects, so a replayed tap meets them.
  useEffect(() => startTransition(() => setSettled(true)), [])
  useEffect(() => {
    if (settled) setTimeout(() => window.__appReady?.(true))
  }, [settled])
  return children
}
