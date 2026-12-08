import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import {
  FEEDBACK_PROMPTS_KEY,
  canPrompt,
  recordDismiss,
  recordReply,
  recordShown,
} from '@/lib/feedbackPrompts'

const DAY = 24 * 60 * 60 * 1000
const T0 = 1_800_000_000_000

describe('feedbackPrompts', () => {
  const store = new Map<string, string>()
  const storage = window.localStorage as unknown as Record<string, ReturnType<typeof vi.fn>>

  beforeEach(() => {
    store.clear()
    storage.getItem.mockImplementation((k: string) => store.get(k) ?? null)
    storage.setItem.mockImplementation((k: string, v: string) => void store.set(k, v))
  })

  afterEach(() => {
    storage.getItem.mockReset()
    storage.setItem.mockReset()
    vi.unstubAllGlobals()
  })

  it('allows a first prompt', () => {
    expect(canPrompt('difficulty', 'seed-a', T0)).toBe(true)
  })

  it('prompts once per seed', () => {
    recordShown('difficulty', 'seed-a', T0)
    expect(canPrompt('difficulty', 'seed-a', T0 + 1)).toBe(false)
    expect(canPrompt('difficulty', 'seed-b', T0 + 1)).toBe(true)
  })

  it('pauses 7 days after a reply', () => {
    recordReply('difficulty', T0)
    expect(canPrompt('difficulty', 'seed-b', T0 + 7 * DAY - 1)).toBe(false)
    expect(canPrompt('difficulty', 'seed-b', T0 + 7 * DAY)).toBe(true)
  })

  it('pauses 7 days after two dismissals, not one', () => {
    recordDismiss('difficulty', T0)
    expect(canPrompt('difficulty', 'seed-b', T0 + 1)).toBe(true)
    recordDismiss('difficulty', T0 + 2)
    expect(canPrompt('difficulty', 'seed-c', T0 + 3)).toBe(false)
    expect(canPrompt('difficulty', 'seed-c', T0 + 2 + 7 * DAY)).toBe(true)
  })

  it('restarts the dismissal count after a pause', () => {
    recordDismiss('difficulty', T0)
    recordDismiss('difficulty', T0)
    recordDismiss('difficulty', T0 + 8 * DAY)
    expect(canPrompt('difficulty', 'seed-z', T0 + 8 * DAY + 1)).toBe(true)
  })

  it('tracks kinds independently', () => {
    recordReply('difficulty', T0)
    expect(canPrompt('missing', undefined, T0 + 1)).toBe(true)
  })

  it('uses a 30-day cadence for missing', () => {
    recordShown('missing', undefined, T0)
    expect(canPrompt('missing', undefined, T0 + 30 * DAY - 1)).toBe(false)
    expect(canPrompt('missing', undefined, T0 + 30 * DAY)).toBe(true)
  })

  it('pauses missing for 7 days after two dismissals', () => {
    recordDismiss('missing', T0)
    recordDismiss('missing', T0)
    expect(canPrompt('missing', undefined, T0 + 7 * DAY - 1)).toBe(false)
    expect(canPrompt('missing', undefined, T0 + 7 * DAY)).toBe(true)
  })

  it('pauses missing for 7 days after a reply', () => {
    recordReply('missing', T0)
    expect(canPrompt('missing', undefined, T0 + 7 * DAY - 1)).toBe(false)
    expect(canPrompt('missing', undefined, T0 + 7 * DAY)).toBe(true)
  })

  it('ignores seeds for missing', () => {
    recordShown('missing', undefined, T0)
    expect(JSON.parse(store.get(FEEDBACK_PROMPTS_KEY)!).missing.seeds).toEqual([])
    expect(canPrompt('missing', 'anything', T0 + 30 * DAY)).toBe(true)
  })

  it('shows missing again at exactly lastShown + 30 days', () => {
    recordShown('missing', undefined, T0)
    expect(canPrompt('missing', undefined, T0 + 30 * DAY)).toBe(true)
  })

  it('persists under the versioned key', () => {
    recordShown('difficulty', 'seed-a', T0)
    expect(FEEDBACK_PROMPTS_KEY).toBe('ironvolume.feedbackPrompts.v1')
    expect(store.get(FEEDBACK_PROMPTS_KEY)).toContain('seed-a')
  })

  it('treats corrupt storage as empty', () => {
    store.set(FEEDBACK_PROMPTS_KEY, '{not json')
    expect(canPrompt('difficulty', 'seed-a', T0)).toBe(true)
    expect(() => recordShown('difficulty', 'seed-a', T0)).not.toThrow()
  })

  it('swallows storage errors', () => {
    storage.getItem.mockImplementation(() => {
      throw new Error('denied')
    })
    storage.setItem.mockImplementation(() => {
      throw new Error('quota')
    })
    expect(canPrompt('difficulty', 'seed-a', T0)).toBe(false)
    expect(() => recordReply('difficulty', T0)).not.toThrow()
    expect(() => recordDismiss('difficulty', T0)).not.toThrow()
    expect(() => recordShown('difficulty', 'seed-a', T0)).not.toThrow()
  })

  it('is safe without window', () => {
    vi.stubGlobal('window', undefined)
    expect(canPrompt('difficulty', 'seed-a', T0)).toBe(false)
    expect(() => recordReply('difficulty', T0)).not.toThrow()
  })

  it('pauses again after two dismissals once an earlier pause expired', () => {
    recordDismiss('difficulty', T0)
    recordDismiss('difficulty', T0)
    const later = T0 + 8 * DAY
    expect(canPrompt('difficulty', 'seed-x', later)).toBe(true)
    recordDismiss('difficulty', later)
    recordDismiss('difficulty', later)
    expect(canPrompt('difficulty', 'seed-y', later + 1)).toBe(false)
  })
})
