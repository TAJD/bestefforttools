import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import WorkoutGenerator from '@/components/WorkoutGenerator'

// Mock the workout generator
vi.mock('@/lib/workoutGenerator', () => ({
  generateWorkout: vi.fn(),
}))

describe('21-15-9 UI Behavior', () => {
  const mockWorkout = {
    movements: [
      {
        exercise: {
          name: 'Thrusters',
          type: ['total'],
          modality: 'reps',
          icon: 'dumbbell',
          timePerStandardMeasure: 4,
        },
        units: 21,
      },
      {
        exercise: {
          name: 'Burpees',
          type: ['total'],
          modality: 'reps',
          icon: 'arrow-down-up',
          timePerStandardMeasure: 8,
        },
        units: 21,
      },
    ],
    rounds: 3,
    estimatedTime: 600,
  }

  beforeEach(() => {
    vi.clearAllMocks()
    // Mock fetch globally
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve(mockWorkout),
    })
  })

  it('should disable time dropdown when 21-15-9 is selected', async () => {
    render(<WorkoutGenerator />)

    // Find and click the workout type select
    const typeSelectButton = screen.getByText('Couplet (2 movements)').closest('button')
    expect(typeSelectButton).toBeTruthy()
    fireEvent.click(typeSelectButton!)

    // Select 21-15-9 option
    const option = screen.getByText('21-15-9 (Descending reps)')
    fireEvent.click(option)

    // Check that time dropdown is disabled by checking for disabled attribute and styling
    await waitFor(() => {
      const timeDropdown = screen.getByText('5 minutes').closest('button')
      expect(timeDropdown).toHaveAttribute('disabled')
      expect(timeDropdown).toHaveClass('cursor-not-allowed', 'opacity-50')
    })
  })

  it('should display "21-15-9 For Time:" as workout header after generation', async () => {
    render(<WorkoutGenerator />)

    // Select 21-15-9 workout type
    const typeSelectButton = screen.getByText('Couplet (2 movements)').closest('button')
    fireEvent.click(typeSelectButton!)

    const option = screen.getByText('21-15-9 (Descending reps)')
    fireEvent.click(option)

    // Generate workout
    const generateButton = screen.getByRole('button', { name: /generate/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('21-15-9 For Time:')).toBeInTheDocument()
    })
  })

  it('should display three rounds with correct rep counts', async () => {
    render(<WorkoutGenerator />)

    // Select 21-15-9 workout type
    const typeSelectButton = screen.getByText('Couplet (2 movements)').closest('button')
    fireEvent.click(typeSelectButton!)

    const option = screen.getByText('21-15-9 (Descending reps)')
    fireEvent.click(option)

    // Generate workout
    const generateButton = screen.getByRole('button', { name: /generate/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('Round 1: 21 reps each')).toBeInTheDocument()
      expect(screen.getByText('Round 2: 15 reps each')).toBeInTheDocument()
      expect(screen.getByText('Round 3: 9 reps each')).toBeInTheDocument()
    })
  })

  it('should display exercise names WITHOUT rep counts for 21-15-9', async () => {
    render(<WorkoutGenerator />)

    // Select 21-15-9 workout type
    const typeSelectButton = screen.getByText('Couplet (2 movements)').closest('button')
    fireEvent.click(typeSelectButton!)

    const option = screen.getByText('21-15-9 (Descending reps)')
    fireEvent.click(option)

    // Generate workout
    const generateButton = screen.getByRole('button', { name: /generate/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      // Should show exercise names without rep counts (3 times each, once per round)
      const thrusterElements = screen.getAllByText('Thrusters')
      const burpeeElements = screen.getAllByText('Burpees')
      expect(thrusterElements).toHaveLength(3) // Once per round
      expect(burpeeElements).toHaveLength(3) // Once per round

      // Should NOT show "21 reps Thrusters" format
      expect(screen.queryByText('21 reps Thrusters')).not.toBeInTheDocument()
      expect(screen.queryByText('15 reps Thrusters')).not.toBeInTheDocument()
      expect(screen.queryByText('9 reps Thrusters')).not.toBeInTheDocument()
    })
  })

  it('should clear workout when switching workout types', async () => {
    render(<WorkoutGenerator />)

    // Select 21-15-9 and generate workout
    const typeSelectButton = screen.getByText('Couplet (2 movements)').closest('button')
    fireEvent.click(typeSelectButton!)

    const option = screen.getByText('21-15-9 (Descending reps)')
    fireEvent.click(option)

    const generateButton = screen.getByRole('button', { name: /generate/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('21-15-9 For Time:')).toBeInTheDocument()
    })

    // Switch back to couplet - need to click the dropdown that now shows "21-15-9"
    const currentTypeButton = screen.getByText('21-15-9 (Descending reps)').closest('button')
    fireEvent.click(currentTypeButton!)

    const coupletOption = screen.getByText('Couplet (2 movements)')
    fireEvent.click(coupletOption)

    // Workout should be cleared
    await waitFor(() => {
      expect(screen.queryByText('21-15-9 For Time:')).not.toBeInTheDocument()
      expect(screen.queryByText('Round 1: 21 reps each')).not.toBeInTheDocument()
    })
  })
})
