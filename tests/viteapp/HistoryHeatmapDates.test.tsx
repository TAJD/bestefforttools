import { afterEach, beforeEach, describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { getDailyWorkoutCounts, getLongestStreak } from '@/lib/workoutHistory'
import { History } from '@/viteapp/pages/History'

const store: Record<string, string> = {}

function seedActivity(days: Record<string, number>) {
  store['ironvolume.activityDays.v1'] = JSON.stringify({ version: 1, days })
}

describe('IV-346: heatmap dates use real calendar months', () => {
  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k]
    vi.mocked(window.localStorage.getItem).mockImplementation((k) => store[k] ?? null)
    vi.mocked(window.localStorage.setItem).mockImplementation((k, v) => {
      store[k] = String(v)
    })
    vi.useFakeTimers({ toFake: ['Date'] })
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns YYYY-MM-DD keys with 1-based months', () => {
    vi.setSystemTime(new Date(2026, 0, 15, 12))
    seedActivity({ '2026-01-15': 2 })
    const counts = getDailyWorkoutCounts(undefined, 30)
    expect(counts.at(-1)).toEqual({ date: '2026-01-15', count: 2 })
    expect(counts[0].date).toBe('2025-12-17')
  })

  it('longest streak still spans a month boundary', () => {
    vi.setSystemTime(new Date(2026, 9, 2, 12))
    seedActivity({ '2026-09-29': 1, '2026-09-30': 1, '2026-10-01': 1 })
    expect(getLongestStreak()).toBe(3)
  })

  for (const [month, date, expected] of [
    [0, '2026-01-15', /Jan/],
    [8, '2026-09-26', /Sep/],
  ] as const) {
    it(`labels ${date} with the right month`, async () => {
      vi.setSystemTime(new Date(2026, month, Number(date.slice(-2)), 12))
      seedActivity({ [date]: 1 })
      store['ironvolume.workoutHistory.v1'] = JSON.stringify([
        {
          id: 'x',
          createdAt: Date.now(),
          favourite: false,
          type: 'couplet',
          focus: 'total',
          targetTime: 5,
          workout: { movements: [], rounds: 1, estimatedTime: 60 },
        },
      ])
      const { container } = render(<History />)
      await waitFor(() => expect(screen.getByText(/active days/i)).toBeInTheDocument())
      const titles = [...container.querySelectorAll('[title]')].map((el) =>
        el.getAttribute('title')
      )
      const active = titles.filter((t) => t?.endsWith(': 1 workout'))
      expect(active).toHaveLength(1)
      expect(active[0]).toMatch(expected)
      expect(titles.some((t) => t?.includes('Invalid Date'))).toBe(false)
      expect(container.querySelector('[title$=": 1 workout"]')).toHaveClass('h-full')
    })
  }
})
