import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { History } from '@/viteapp/pages/History'

vi.mock('@/lib/workoutHistory', () => ({
  loadHistory: () => [],
  clearHistory: vi.fn(),
  getCurrentStreak: () => 0,
  entryActivity: () => null,
  TOOL_LABEL: {},
  getLongestStreak: () => 0,
  getDailyWorkoutCounts: () => [],
  getTotalSessions: () => 0,
  historyToCsv: () => '',
  historyToJson: () => '{}',
  importHistoryFromJson: () => ({ imported: 0, skipped: 0 }),
}))

describe('History', () => {
  it('shows the empty state with a link to the workout generator', async () => {
    render(<History />)

    await waitFor(() => {
      expect(screen.getByText('No history yet')).toBeInTheDocument()
    })
    expect(screen.getByRole('link', { name: 'Generate one →' })).toHaveAttribute(
      'href',
      '/workout-generator'
    )
  })
})
