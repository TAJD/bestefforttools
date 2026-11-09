/**
 * Read a bounded integer from a URLSearchParams. Returns undefined when the
 * key is missing, non-numeric, or outside [min, max]. Always rounds.
 */
export function readBoundedInt(
  params: URLSearchParams,
  key: string,
  min: number,
  max: number
): number | undefined {
  const raw = params.get(key)
  if (raw == null) return undefined
  const n = Number(raw)
  if (!Number.isFinite(n)) return undefined
  const r = Math.round(n)
  if (r < min || r > max) return undefined
  return r
}

/** Like readBoundedInt, but keeps the value to the nearest half unit (0.5 kg lift steps). */
export function readBoundedHalf(
  params: URLSearchParams,
  key: string,
  min: number,
  max: number
): number | undefined {
  const raw = params.get(key)
  if (raw == null) return undefined
  const n = Number(raw)
  if (!Number.isFinite(n)) return undefined
  const r = Math.round(n * 2) / 2
  if (r < min || r > max) return undefined
  return r
}
