const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

export function isDateKey(value: string): boolean {
  if (!DATE_KEY_RE.test(value)) return false
  const parsed = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value
}

export function todayDateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10)
}

function msUntilNextMidnight(now: Date): number {
  const utc = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1)
  const local = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime()
  return Math.max(1000, Math.min(utc, local) - now.getTime() + 1000)
}

/**
 * useSyncExternalStore subscriber for "today": daily content uses UTC days
 * (the snapshot cron runs on UTC), Core Activation uses the local day. Fires at
 * the next UTC or local midnight, whichever is first, and whenever the tab
 * becomes visible again, so a page left open overnight rolls over.
 */
export function subscribeToDayChange(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {}
  let timer: ReturnType<typeof setTimeout>
  const arm = () => {
    timer = setTimeout(() => {
      onChange()
      arm()
    }, msUntilNextMidnight(new Date()))
  }
  const onVisible = () => {
    if (document.visibilityState === 'visible') onChange()
  }
  arm()
  document.addEventListener('visibilitychange', onVisible)
  return () => {
    clearTimeout(timer)
    document.removeEventListener('visibilitychange', onVisible)
  }
}
