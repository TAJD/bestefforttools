import { describe, expect, it } from 'vitest'
import { isDateKey } from './dailyDateKey'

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
