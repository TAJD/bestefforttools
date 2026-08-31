import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { AthxCalculator } from '@/app/athx-benchmark-calculator/AthxCalculator'

let mockSearchParamsString = ''
const replaceMock = vi.fn()

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
  useRouter: () => ({ replace: replaceMock }),
}))

describe('AthxCalculator', () => {
  beforeEach(() => {
    mockSearchParamsString = ''
    vi.clearAllMocks()
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('does not rewrite the URL on a clean load', async () => {
    render(<AthxCalculator />)

    await vi.advanceTimersByTimeAsync(500)

    expect(replaceMock).not.toHaveBeenCalled()
  })

  it('writes the URL after the first edit', async () => {
    render(<AthxCalculator />)

    const press = screen.getByLabelText(/strict press 1rm/i)
    fireEvent.change(press, { target: { value: '60' } })

    await vi.advanceTimersByTimeAsync(500)

    expect(replaceMock).toHaveBeenCalled()
  })

  it('leaves a shared link untouched until the visitor edits it', async () => {
    mockSearchParamsString = 'athx=1&v=1&d=0&g=0&p1=60&sq=100&dl=140'
    render(<AthxCalculator />)

    await vi.advanceTimersByTimeAsync(500)

    expect(replaceMock).not.toHaveBeenCalled()
  })
})
