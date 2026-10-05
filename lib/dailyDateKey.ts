const DATE_KEY_RE = /^\d{4}-\d{2}-\d{2}$/

export function isDateKey(value: string): boolean {
  return DATE_KEY_RE.test(value) && !Number.isNaN(Date.parse(`${value}T00:00:00Z`))
}

export function todayDateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10)
}
