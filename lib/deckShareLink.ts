/**
 * Encode/decode the suit→exercise mapping for the Deck of Cards workout
 * generator. Order is fixed: Spades, Hearts, Clubs, Diamonds.
 */

const KEY = 'deck'
const MAX_LEN = 40

export interface DeckSetup {
  /** Length 4. Index 0=♠, 1=♥, 2=♣, 3=♦. */
  exercises: [string, string, string, string]
}

export function encodeDeckSetup(setup: DeckSetup): string {
  const params = new URLSearchParams()
  params.set(KEY, setup.exercises.map((s) => encodeURIComponent(s.slice(0, MAX_LEN))).join('|'))
  return params.toString()
}

function decodePart(part: string): string {
  try {
    return decodeURIComponent(part)
  } catch {
    return part
  }
}

export interface DecodedDeckSetup {
  exercises?: [string, string, string, string]
}

export function decodeDeckSetup(params: URLSearchParams): DecodedDeckSetup {
  const raw = params.get(KEY)
  if (!raw) return {}
  const parts = raw.split('|').map(decodePart)
  if (parts.length !== 4) return {}
  if (parts.some((p) => p.length === 0)) return {}
  const trimmed = parts.map((p) => p.slice(0, MAX_LEN)) as [string, string, string, string]
  return { exercises: trimmed }
}
