import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { Goals } from '@/viteapp/pages/Goals'

vi.mock('@/lib/userPrefs', () => ({
  loadPrefs: () => ({ goals: { sessionsPerWeek: 4 } }),
  setGoals: vi.fn(),
}))

const NOW = Date.now()
const entry = (minutes: number, completedAt?: number) => ({
  id: String(minutes),
  createdAt: NOW,
  completedAt,
  workout: { movements: [], rounds: 1, estimatedTime: minutes * 60 },
})

vi.mock('@/lib/workoutHistory', () => ({
  loadHistory: () => [entry(20, NOW), entry(30)],
  getCurrentStreak: () => 0,
  getDailyWorkoutCounts: () => [],
}))

describe('Goals', () => {
  it('renders the saved sessions-per-week target after hydration', async () => {
    render(<Goals />)

    await waitFor(() => {
      expect(screen.getByPlaceholderText('3')).toHaveValue('4')
    })
  })

  it('counts minutes only from finished workouts', async () => {
    render(<Goals />)

    await waitFor(() => {
      expect(screen.getByText('20 / 240 min')).toBeInTheDocument()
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
