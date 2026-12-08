export function revealNearest(el: Element | null | undefined): () => void {
  if (!el) return () => {}
  const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  const id = requestAnimationFrame(() =>
    el.scrollIntoView?.({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' })
  )
  return () => cancelAnimationFrame(id)
}
