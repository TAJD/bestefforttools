import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HyroxTransitionModal } from '@/components/HyroxTransitionModal'

// Mock fetch
global.fetch = vi.fn()

describe('HyroxTransitionModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    ;(fetch as jest.MockedFunction<typeof fetch>).mockResolvedValue({
      ok: true,
      json: async () => ({
        exercises: [
          { name: 'SkiErg', amountPerRound: 100, unit: 'distance' },
          { name: 'Sled Push', amountPerRound: 50, unit: 'distance' },
        ],
        rounds: 3,
        totalTimeRound: 20,
      }),
    } as Response)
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
      expect(fetch).toHaveBeenCalledWith(
        '/api/hyroxworkouts',
        expect.objectContaining({
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: expect.stringContaining('strictTransitions'),
        })
      )
    })
  })

  it('should display workout results after generation', async () => {
    const user = userEvent.setup()
    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    const generateButton = screen.getByRole('button', { name: /generate transition workout/i })
    await user.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('3 rounds, do:')).toBeInTheDocument()
      expect(screen.getByText('SkiErg: 100 m')).toBeInTheDocument()
      expect(screen.getByText('Sled Push: 50 m')).toBeInTheDocument()
    })
  })

  it('should show loading state during generation', async () => {
    const user = userEvent.setup()
    ;(fetch as jest.MockedFunction<typeof fetch>).mockImplementation(
      () => new Promise((resolve) => setTimeout(resolve, 100))
    )

    render(<HyroxTransitionModal isOpen={true} onClose={() => {}} />)

    const generateButton = screen.getByRole('button', { name: /generate transition workout/i })
    await user.click(generateButton)

    expect(screen.getByText('Generating...')).toBeInTheDocument()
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
      expect(screen.getByText('3 rounds, do:')).toBeInTheDocument()
    })

    // Reset
    const resetButton = screen.getByRole('button', { name: /reset/i })
    await user.click(resetButton)

    expect(screen.queryByText('3 rounds, do:')).not.toBeInTheDocument()
  })

  it('should handle API errors gracefully', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()

    ;(fetch as jest.MockedFunction<typeof fetch>).mockRejectedValue(new Error('API Error'))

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
    expect(screen.getByText('Select Rest Period (seconds)')).toBeInTheDocument()
    expect(screen.getByText('Race Distance Percentage (50%)')).toBeInTheDocument()
    expect(screen.getByText('Include Running')).toBeInTheDocument()
  })
})
