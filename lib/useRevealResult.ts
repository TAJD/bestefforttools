import { useEffect, useRef } from 'react'

export function useRevealResult<T extends HTMLElement>(key: unknown, { onMount = false } = {}) {
  const ref = useRef<T>(null)
  const isFirstRender = useRef(!onMount)

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false
      return
    }
    const el = ref.current
    if (key == null || !el) return
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    const { top } = el.getBoundingClientRect()
    if (top < 0 || top > window.innerHeight * 0.5) {
      el.scrollIntoView?.({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' })
    }
    el.focus({ preventScroll: true })
  }, [key])

  return ref
}
