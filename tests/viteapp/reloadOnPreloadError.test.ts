import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { reloadOnPreloadError } from '@/viteapp/reloadOnPreloadError'

const fail = () => window.dispatchEvent(new Event('vite:preloadError'))

describe('reloadOnPreloadError', () => {
  let stop: () => void
  const reload = vi.fn()

  beforeEach(() => {
    sessionStorage.clear()
    reload.mockClear()
    vi.useFakeTimers()
    stop = reloadOnPreloadError(reload)
  })

  afterEach(() => {
    stop()
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('reloads once, not in a loop', () => {
    fail()
    fail()
    expect(reload).toHaveBeenCalledTimes(1)
  })

  it('reloads again for a failure much later in the same tab', () => {
    fail()
    vi.advanceTimersByTime(6 * 60 * 1000)
    fail()
    expect(reload).toHaveBeenCalledTimes(2)
  })

  it('does not reload when the guard cannot be stored', () => {
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied')
    })
    fail()
    expect(reload).not.toHaveBeenCalled()
  })
})
