import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { generateWorkout } from '@/lib/workoutGenerator'
import type { GeneratedWorkout } from '@/types/workouts'

// Mock the workout generator
vi.mock('@/lib/workoutGenerator', () => ({
  generateWorkout: vi.fn(),
  findSubstitute: vi.fn(),
  replaceMovement: vi.fn(),
}))

const openCustomize = async () => {
  fireEvent.click(screen.getByRole('button', { name: /customize workout/i }))
  await screen.findByText('Couplet (2 movements)')
}

describe('21-15-9 UI Behavior', () => {
  const mockWorkout = {
    movements: [
      {
        exercise: {
          name: 'Thruster',
          type: ['total'],
          modality: 'reps',
          icon: 'dumbbell',
          timePerStandardMeasure: 4,
        },
        units: 21,
      },
      {
        exercise: {
          name: 'Burpee',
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
  } as GeneratedWorkout

  beforeEach(() => {
    vi.clearAllMocks()
    window.localStorage.clear()
    vi.mocked(generateWorkout).mockReturnValue(mockWorkout)
  })

  it('should disable time dropdown when 21-15-9 is selected', async () => {
    render(<WorkoutGenerator />)
    await openCustomize()

    const typeSelectButton = screen.getByText('Couplet (2 movements)').closest('button')
    expect(typeSelectButton).toBeTruthy()
    fireEvent.click(typeSelectButton!)

    const option = screen.getByText('21-15-9 (Descending reps)')
    fireEvent.click(option)

    await waitFor(() => {
      const timeDropdown = screen.getByText('5 minutes').closest('button')
      expect(timeDropdown).toHaveAttribute('disabled')
      expect(timeDropdown).toHaveClass('cursor-not-allowed', 'opacity-50')
    })
  })

  it('should display "21-15-9 For Time:" as workout header after generation', async () => {
    render(<WorkoutGenerator />)
    await openCustomize()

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
    await openCustomize()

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
    await openCustomize()

    const typeSelectButton = screen.getByText('Couplet (2 movements)').closest('button')
    fireEvent.click(typeSelectButton!)

    const option = screen.getByText('21-15-9 (Descending reps)')
    fireEvent.click(option)

    // Generate workout
    const generateButton = screen.getByRole('button', { name: /generate/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      // 3 occurrences in rounds + 1 in the (collapsed) RPE log section.
      const thrusterElements = screen.getAllByText('Thruster')
      const burpeeElements = screen.getAllByText('Burpee')
      expect(thrusterElements).toHaveLength(4)
      expect(burpeeElements).toHaveLength(4)

      expect(screen.queryByText('21 reps Thrusters')).not.toBeInTheDocument()
      expect(screen.queryByText('15 reps Thrusters')).not.toBeInTheDocument()
      expect(screen.queryByText('9 reps Thrusters')).not.toBeInTheDocument()
    })
  })

  it('should clear workout when switching workout types', async () => {
    render(<WorkoutGenerator />)
    await openCustomize()

    const typeSelectButton = screen.getByText('Couplet (2 movements)').closest('button')
    fireEvent.click(typeSelectButton!)

    const option = screen.getByText('21-15-9 (Descending reps)')
    fireEvent.click(option)

    const generateButton = screen.getByRole('button', { name: /generate/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('21-15-9 For Time:')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /customize workout/i }))
    await screen.findByText('21-15-9 (Descending reps)')
    const currentTypeButton = screen.getByText('21-15-9 (Descending reps)').closest('button')
    fireEvent.click(currentTypeButton!)

    const coupletOption = screen.getByText('Couplet (2 movements)')
    fireEvent.click(coupletOption)

    await waitFor(() => {
      expect(screen.queryByText('21-15-9 For Time:')).not.toBeInTheDocument()
      expect(screen.queryByText('Round 1: 21 reps each')).not.toBeInTheDocument()
    })
  })
})
