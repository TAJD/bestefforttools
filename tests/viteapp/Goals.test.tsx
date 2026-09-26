import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { Goals } from '@/viteapp/pages/Goals'

vi.mock('@/lib/userPrefs', () => ({
  loadPrefs: () => ({ goals: { sessionsPerWeek: 4 } }),
  setGoals: vi.fn(),
}))

vi.mock('@/lib/workoutHistory', () => ({
  loadHistory: () => [],
  getCurrentStreak: () => 0,
  getDailyWorkoutCounts: () => [],
}))

describe('Goals', () => {
  it('renders the saved sessions-per-week target after hydration', async () => {
    render(<Goals />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText('3')).toHaveValue(4)
    })
  })

  it('links to history and profile', async () => {
    render(<Goals />)

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'View history →' })).toHaveAttribute(
        'href',
        '/history'
      )
    })
    expect(screen.getByRole('link', { name: 'Edit profile →' })).toHaveAttribute('href', '/profile')
  })
})
