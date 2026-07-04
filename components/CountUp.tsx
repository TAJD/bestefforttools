'use client'

import { useEffect, useState } from 'react'
import { usePrefersReducedMotion } from '@/lib/usePrefersReducedMotion'

interface Props {
  value: number
  duration?: number
  className?: string
}

/**
 * Animates a number counting up from 0 to `value`. Honours
 * `prefers-reduced-motion` — users with it set see the final value
 * rendered instantly.
 */
export function CountUp({ value, duration = 600, className }: Props) {
  const reducedMotion = usePrefersReducedMotion()
  const [display, setDisplay] = useState(reducedMotion ? value : 0)

  useEffect(() => {
    if (reducedMotion) {
      /* eslint-disable-next-line react-hooks/set-state-in-effect */
      setDisplay(value)
      return
    }
    const start = performance.now()
    const from = 0
    let raf = 0
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration)
      // Ease-out cubic for a confident, quick settle.
      const eased = 1 - Math.pow(1 - t, 3)
      setDisplay(Math.round(from + (value - from) * eased))
      if (t < 1) raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [value, duration, reducedMotion])

  return (
    <span aria-live="off" className={className}>
      {display}
    </span>
  )
}
