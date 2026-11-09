import { afterEach, describe, expect, it, vi } from 'vitest'
import { isDateKey, subscribeToDayChange } from './dailyDateKey'

describe('isDateKey', () => {
  it.each(['2026-09-04', '2024-02-29'])('accepts the real date %s', (value) => {
    expect(isDateKey(value)).toBe(true)
  })

  it.each(['2026-13-40', '2026-02-30', '2025-02-29', '2026-9-4', '../2026-09-04', ''])(
    'rejects %j',
    (value) => {
      expect(isDateKey(value)).toBe(false)
    }
  )
})

describe('subscribeToDayChange', () => {
  afterEach(() => vi.useRealTimers())

  it('fires at the next midnight and when the tab becomes visible', () => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-09-26T23:59:00Z'))
    const onChange = vi.fn()
    const unsubscribe = subscribeToDayChange(onChange)

    vi.advanceTimersByTime(2 * 60 * 1000)
    expect(onChange).toHaveBeenCalledTimes(1)

    document.dispatchEvent(new Event('visibilitychange'))
    expect(onChange).toHaveBeenCalledTimes(2)

    unsubscribe()
    document.dispatchEvent(new Event('visibilitychange'))
    vi.advanceTimersByTime(48 * 60 * 60 * 1000)
    expect(onChange).toHaveBeenCalledTimes(2)
  })
})
