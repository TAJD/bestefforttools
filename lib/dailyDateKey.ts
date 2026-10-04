export function todayDateKey(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10)
}
