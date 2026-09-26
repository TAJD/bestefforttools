import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { generateWorkout } from '@/lib/workoutGenerator'
import { loadHistory } from '@/lib/workoutHistory'

vi.mock('@/lib/workoutGenerator', () => ({
  generateWorkout: vi.fn(),
  findSubstitute: vi.fn(),
  replaceMovement: vi.fn(),
}))

describe('IV-329: empty pool empty-state', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    window.localStorage.clear()
    vi.mocked(generateWorkout).mockReturnValue({ movements: [], rounds: 3, estimatedTime: 0 })
  })

  it('shows a "no movements match" message instead of a workout and does not save history', async () => {
    render(<WorkoutGenerator />)
    fireEvent.click(screen.getByRole('button', { name: /generate workout/i }))

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent(/no movements match your settings/i)
    })
    expect(screen.queryByText(/for time/i)).not.toBeInTheDocument()
    expect(loadHistory()).toHaveLength(0)
  })
})
