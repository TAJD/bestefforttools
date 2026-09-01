/**
 * Seeded pseudo-random number generation for reproducible workouts.
 *
 * The same seed + the same generator config = the same workout. This is
 * the foundation for sharing workouts via URL (?seed=abc123), debugging,
 * and deterministic tests.
 */

const SEED_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789'
const SEED_LENGTH = 6

/**
 * Generate a fresh 6-character seed using Math.random. Result matches
 * /^[a-z0-9]{6}$/ — short enough to read aloud, large enough that
 * collisions over a single user's session are negligible (36^6 ≈ 2B).
 */
export function makeSeed(): string {
  let out = ''
  for (let i = 0; i < SEED_LENGTH; i++) {
    out += SEED_ALPHABET[Math.floor(Math.random() * SEED_ALPHABET.length)]
  }
  return out
}

/** True iff `value` looks like a generated seed. Use for URL param validation. */
export function isValidSeed(value: unknown): value is string {
  return typeof value === 'string' && /^[a-z0-9]{6}$/.test(value)
}

/**
 * xmur3 string hasher. Returns a stateful function that, when called,
 * yields a fresh 32-bit unsigned integer derived from the original seed.
 * We invoke it once to seed the PRNG below.
 */
function hashSeed(seed: string): () => number {
  let h = 1779033703 ^ seed.length
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353)
    h = (h << 13) | (h >>> 19)
  }
  return () => {
    h = Math.imul(h ^ (h >>> 16), 2246822507)
    h = Math.imul(h ^ (h >>> 13), 3266489909)
    return (h ^= h >>> 16) >>> 0
  }
}

/**
 * Mulberry32: a fast, well-distributed PRNG with 32 bits of state. Plenty
 * for workout generation — we just need uniform [0, 1) draws.
 */
function mulberry32(state: number): () => number {
  let s = state
  return () => {
    s = (s + 0x6d2b79f5) | 0
    let t = s
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/**
 * Build a deterministic Math.random-compatible function from a seed string.
 *
 * Same seed in -> same draw sequence out, regardless of platform.
 */
export function rngFromSeed(seed: string): () => number {
  const hasher = hashSeed(seed)
  // hashSeed actually returns a stateful hasher — call once to get the state.
  return mulberry32(hasher())
}

export function deriveSeed(input: string): string {
  const rng = rngFromSeed(input)
  let out = ''
  for (let i = 0; i < SEED_LENGTH; i++) {
    out += SEED_ALPHABET[Math.floor(rng() * SEED_ALPHABET.length)]
  }
  return out
}
