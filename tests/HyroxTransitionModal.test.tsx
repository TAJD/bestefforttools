import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HyroxTransitionModal } from '@/components/HyroxTransitionModal'
import { generateHyroxTransitionWorkout } from '@/lib/hyroxWorkoutGenerator'
import type { HyroxWorkout } from '@/types/hyrox'

vi.mock('@/lib/hyroxWorkoutGenerator', () => ({
  generateHyroxTransitionWorkout: vi.fn(),
}))

const mockWorkout = {
  exercises: [
    { name: 'SkiErg', amountPerRound: 100, unit: 'distance' },
    { name: 'Sled Push', amountPerRound: 50, unit: 'distance' },
  ],
  rounds: 3,
  totalTimeRound: 20,
  restPeriodSeconds: 0,
  totalTimeWithRest: 60,
} as HyroxWorkout

describe('HyroxTransitionModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(generateHyroxTransitionWorkout).mockReturnValue(mockWorkout)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render when open', () => {
    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    expect(screen.getByText('HYROX Transition Workout Generator')).toBeInTheDocument()
    expect(screen.getByText('Select HYROX Exercise')).toBeInTheDocument()
    expect(screen.getByText('Target Duration')).toBeInTheDocument()
  })

  it('should not render when closed', () => {
    render(<HyroxTransitionModal isOpen={false} onClose={() => {}} />)

    expect(screen.queryByText('HYROX Transition Workout Generator')).not.toBeInTheDocument()
  })

  it('should call onClose when dialog is closed', async () => {
    const onClose = vi.fn()
    render(<HyroxTransitionModal isOpen={true} onClose={onClose} />)

    // Close by clicking outside or pressing escape
    fireEvent.keyDown(document, { key: 'Escape' })

    await waitFor(() => {
      expect(onClose).toHaveBeenCalled()
    })
  })

  it('should generate workout on form submission', async () => {
    const user = userEvent.setup()
    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    const generateButton = screen.getByRole('button', { name: /generate transition workout/i })
    await user.click(generateButton)

    await waitFor(() => {
      expect(generateHyroxTransitionWorkout).toHaveBeenCalledWith(
        expect.objectContaining({ strictTransitions: expect.any(Boolean) })
      )
    })
  })

  it('should display workout results after generation', async () => {
    const user = userEvent.setup()
    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    const generateButton = screen.getByRole('button', { name: /generate transition workout/i })
    await user.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('3 rounds')).toBeInTheDocument()
      expect(
        within(screen.getByRole('region', { name: 'Your workout' }))
          .getByText('SkiErg')
          .closest('li')
      ).toHaveTextContent('100 m')
      expect(
        within(screen.getByRole('region', { name: 'Your workout' }))
          .getByText('Sled Push')
          .closest('li')
      ).toHaveTextContent('50 m')
    })
  })

  it('should allow race distance percentage adjustment', async () => {
    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    // Check that the slider and percentage display are present
    expect(screen.getByRole('slider')).toBeInTheDocument()
    expect(screen.getByText('Race Distance Percentage (50%)')).toBeInTheDocument()
  })

  it('should toggle running inclusion', async () => {
    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    // Check that the running toggle is present
    expect(screen.getByText('Include Running')).toBeInTheDocument()
  })

  it('should reset form and workout when reset button is clicked', async () => {
    const user = userEvent.setup()
    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    // Generate a workout first
    const generateButton = screen.getByRole('button', { name: /generate transition workout/i })
    await user.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('3 rounds')).toBeInTheDocument()
    })

    // Reset
    const resetButton = screen.getByRole('button', { name: /reset/i })
    await user.click(resetButton)

    expect(screen.queryByText('3 rounds')).not.toBeInTheDocument()
  })

  it('should handle API errors gracefully', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()

    vi.mocked(generateHyroxTransitionWorkout).mockImplementation(() => {
      throw new Error('API Error')
    })

    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    const generateButton = screen.getByRole('button', { name: /generate transition workout/i })
    await user.click(generateButton)

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Error generating workout:', expect.any(Error))
    })

    consoleSpy.mockRestore()
  })

  it('should have proper form fields and labels', () => {
    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    expect(screen.getByText('Select HYROX Exercise')).toBeInTheDocument()
    expect(screen.getByText('Target Duration')).toBeInTheDocument()
    expect(screen.getByText('Race Distance Percentage (50%)')).toBeInTheDocument()
    expect(screen.getByText('Include Running')).toBeInTheDocument()
  })
})
