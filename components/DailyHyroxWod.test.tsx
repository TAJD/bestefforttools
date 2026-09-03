import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { DailyHyroxWod } from './DailyHyroxWod'
import { getDailyHyroxWod } from '@/lib/dailyHyroxWod'
import { clearHistory, loadHistory } from '@/lib/workoutHistory'

const DATE_KEY = '2026-09-02'

describe('DailyHyroxWod stays a server component', () => {
  it('has no "use client" directive, so the hyrox engine never reaches the client bundle', () => {
    const source = readFileSync(path.join(__dirname, 'DailyHyroxWod.tsx'), 'utf-8')
    expect(source).not.toContain("'use client'")
  })
})

describe('DailyHyroxWod', () => {
  let store: Record<string, string>
  const originalLocalStorage = Object.getOwnPropertyDescriptor(window, 'localStorage')

  beforeAll(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => (k in store ? store[k] : null),
        setItem: (k: string, v: string) => {
          store[k] = v
        },
        removeItem: (k: string) => {
          delete store[k]
        },
        clear: () => {
          store = {}
        },
      },
    })
  })

  afterAll(() => {
    if (originalLocalStorage) Object.defineProperty(window, 'localStorage', originalLocalStorage)
  })

  beforeEach(() => {
    store = {}
    clearHistory()
    vi.setSystemTime(new Date(`${DATE_KEY}T12:00:00Z`))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it("marks today's WOD as done and persists it to history", async () => {
    const daily = getDailyHyroxWod(DATE_KEY)
    render(<DailyHyroxWod daily={daily} />)

    const button = await screen.findByRole('button', { name: 'Mark as done' })
    fireEvent.click(button)

    expect(await screen.findByText('Done today')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Mark as done' })).not.toBeInTheDocument()
    expect(await screen.findByText('Marked as done for today')).toBeInTheDocument()

    const history = loadHistory()
    expect(history).toHaveLength(1)
    expect(history[0].source).toBe('hyrox-wod')
    expect(history[0].hyroxDateKey).toBe(DATE_KEY)
  })

  it('shows the already-done state on mount when already logged today', async () => {
    const daily = getDailyHyroxWod(DATE_KEY)
    render(<DailyHyroxWod daily={daily} />)
    fireEvent.click(await screen.findByRole('button', { name: 'Mark as done' }))
    await screen.findByText('Done today')

    render(<DailyHyroxWod daily={daily} />)
    expect(await screen.findAllByText('Done today')).toHaveLength(2)
  })
})
