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
  await screen.findByRole('radio', { name: 'Couplet' })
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

  it('replaces the time choice with a fixed-scheme note when 21-15-9 is selected', async () => {
    render(<WorkoutGenerator />)
    await openCustomize()

    fireEvent.click(screen.getByRole('radio', { name: '21-15-9' }))

    await waitFor(() => {
      expect(screen.queryByRole('group', { name: 'Time' })).not.toBeInTheDocument()
      expect(screen.getByText(/the rep scheme is fixed/i)).toBeInTheDocument()
    })
  })

  it('should display "21-15-9 For Time:" as workout header after generation', async () => {
    render(<WorkoutGenerator />)
    await openCustomize()

    fireEvent.click(screen.getByRole('radio', { name: '21-15-9' }))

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

    fireEvent.click(screen.getByRole('radio', { name: '21-15-9' }))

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

    fireEvent.click(screen.getByRole('radio', { name: '21-15-9' }))

    // Generate workout
    const generateButton = screen.getByRole('button', { name: /generate/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      const thrusterElements = screen.getAllByText('Thruster')
      const burpeeElements = screen.getAllByText('Burpee')
      expect(thrusterElements).toHaveLength(1)
      expect(burpeeElements).toHaveLength(1)
      expect(screen.getByRole('button', { name: 'Replace Thruster' })).toBeInTheDocument()

      expect(screen.queryByText('21 reps Thrusters')).not.toBeInTheDocument()
      expect(screen.queryByText('15 reps Thrusters')).not.toBeInTheDocument()
      expect(screen.queryByText('9 reps Thrusters')).not.toBeInTheDocument()
    })
  })

  it('should clear workout when switching workout types', async () => {
    render(<WorkoutGenerator />)
    await openCustomize()

    fireEvent.click(screen.getByRole('radio', { name: '21-15-9' }))

    const generateButton = screen.getByRole('button', { name: /generate/i })
    fireEvent.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('21-15-9 For Time:')).toBeInTheDocument()
    })

    fireEvent.click(screen.getByRole('button', { name: /customize workout/i }))
    fireEvent.click(await screen.findByRole('radio', { name: 'Couplet' }))

    await waitFor(() => {
      expect(screen.queryByText('21-15-9 For Time:')).not.toBeInTheDocument()
      expect(screen.queryByText('Round 1: 21 reps each')).not.toBeInTheDocument()
    })
  })
})
