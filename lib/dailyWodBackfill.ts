function nextDateKey(dateKey: string): string {
  const d = new Date(`${dateKey}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + 1)
  return d.toISOString().slice(0, 10)
}

export function missingSnapshotDates(existing: string[], today: string): string[] {
  const have = new Set(existing)
  const sorted = [...have].sort()
  if (sorted.length === 0) return [today]
  const missing: string[] = []
  for (let d = sorted[0]; d <= today; d = nextDateKey(d)) {
    if (!have.has(d)) missing.push(d)
  }
  return missing
}
