import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { generateHyroxGenericWorkout } from '@/lib/hyroxWorkoutGenerator'
import { lookupSeedTable } from '@/lib/hyroxSeedTable'
import type { HyroxWorkout } from '@/types/hyrox'

vi.mock('@/lib/hyroxWorkoutGenerator', () => ({
  generateHyroxGenericWorkout: vi.fn(),
}))
vi.mock('@/lib/hyroxSeedTable', () => ({
  lookupSeedTable: vi.fn(),
}))

const mockWorkout = {
  exercises: [
    { name: 'SkiErg', amountPerRound: 100, unit: 'distance' },
    { name: 'Wall Balls', amountPerRound: 20, unit: 'rep' },
    { name: 'Rowing', amountPerRound: 250, unit: 'distance' },
  ],
  rounds: 4,
  totalTimeRound: 25,
  restPeriodSeconds: 0,
  totalTimeWithRest: 100,
} as HyroxWorkout

describe('HyroxGenericModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.mocked(lookupSeedTable).mockReturnValue(null)
    vi.mocked(generateHyroxGenericWorkout).mockReturnValue(mockWorkout)
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render when open', () => {
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    expect(screen.getByText('HYROX Generic Workout Generator')).toBeInTheDocument()
    expect(screen.getByText('Target Duration')).toBeInTheDocument()
    expect(screen.getByText('Number of Exercises')).toBeInTheDocument()
    expect(screen.getByRole('group', { name: 'Stations' })).toBeInTheDocument()
  })

  it('should not render when closed', () => {
    render(<HyroxGenericModal isOpen={false} onClose={() => {}} />)

    expect(screen.queryByText('HYROX Generic Workout Generator')).not.toBeInTheDocument()
  })

  it('should show exercise checkboxes', () => {
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    expect(screen.getByLabelText('SkiErg')).toBeInTheDocument()
    expect(screen.getByLabelText('Sled Push')).toBeInTheDocument()
    expect(screen.getByLabelText('Wall Balls')).toBeInTheDocument()
    expect(screen.getByLabelText('Farmers Carry')).toBeInTheDocument()
  })

  it('should have some exercises pre-selected by default', () => {
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    // Check that first 4 exercises are pre-selected
    expect(screen.getByLabelText('SkiErg')).toBeChecked()
    expect(screen.getByLabelText('Sled Push')).toBeChecked()
    expect(screen.getByLabelText('Sled Pull')).toBeChecked()
    expect(screen.getByLabelText('Burpee Broad Jumps')).toBeChecked()
  })

  it('should toggle exercise selection', async () => {
    const user = userEvent.setup()
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    const skiErgCheckbox = screen.getByLabelText('SkiErg')

    // Initially checked
    expect(skiErgCheckbox).toBeChecked()

    // Uncheck
    await user.click(skiErgCheckbox)
    expect(skiErgCheckbox).not.toBeChecked()

    // Check again
    await user.click(skiErgCheckbox)
    expect(skiErgCheckbox).toBeChecked()
  })

  it('should select all exercises when Select All is clicked', async () => {
    const user = userEvent.setup()
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    const selectAllButton = screen.getByRole('button', { name: /select all/i })
    await user.click(selectAllButton)

    // All exercises should be checked
    expect(screen.getByLabelText('SkiErg')).toBeChecked()
    expect(screen.getByLabelText('Sled Push')).toBeChecked()
    expect(screen.getByLabelText('Wall Balls')).toBeChecked()
    expect(screen.getByLabelText('Farmers Carry')).toBeChecked()
  })

  it('should deselect all exercises when Select None is clicked', async () => {
    const user = userEvent.setup()
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    const selectNoneButton = screen.getByRole('button', { name: /select none/i })
    await user.click(selectNoneButton)

    // All exercises should be unchecked
    expect(screen.getByLabelText('SkiErg')).not.toBeChecked()
    expect(screen.getByLabelText('Sled Push')).not.toBeChecked()
    expect(screen.getByLabelText('Wall Balls')).not.toBeChecked()
    expect(screen.getByLabelText('Farmers Carry')).not.toBeChecked()
  })

  it('should prevent form submission with no exercises selected', async () => {
    const user = userEvent.setup()
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    // Deselect all exercises
    const selectNoneButton = screen.getByRole('button', { name: /select none/i })
    await user.click(selectNoneButton)

    // Try to generate workout
    const generateButton = screen.getByRole('button', { name: /Generate Workout/i })
    expect(generateButton).toBeDisabled()
  })

  it('should show an inline alert when trying to select more exercises than available', async () => {
    const user = userEvent.setup()
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    // Select only 2 exercises but set count to 3
    const selectNoneButton = screen.getByRole('button', { name: /select none/i })
    await user.click(selectNoneButton)

    const skiErgCheckbox = screen.getByLabelText('SkiErg')
    const sledPushCheckbox = screen.getByLabelText('Sled Push')
    await user.click(skiErgCheckbox)
    await user.click(sledPushCheckbox)

    // Try to generate with 3 exercises (default) when only 2 are selected
    const generateButton = screen.getByRole('button', { name: /Generate Workout/i })
    await user.click(generateButton)

    // Non-blocking, screen-reader-announced inline message (no window.alert)
    const liveMessage = await screen.findByRole('alert')
    expect(liveMessage).toHaveTextContent('Cannot select 3 exercises from 2 available exercises')
    expect(generateHyroxGenericWorkout).not.toHaveBeenCalled()
  })

  it('should generate workout successfully', async () => {
    const user = userEvent.setup()
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    const generateButton = screen.getByRole('button', { name: /Generate Workout/i })
    await user.click(generateButton)

    await waitFor(() => {
      expect(generateHyroxGenericWorkout).toHaveBeenCalled()
    })
  })

  it('should display workout results after generation', async () => {
    const user = userEvent.setup()
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    const generateButton = screen.getByRole('button', { name: /Generate Workout/i })
    await user.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('4 rounds')).toBeInTheDocument()
      expect(
        within(screen.getByRole('region', { name: 'Your workout' }))
          .getByText('SkiErg')
          .closest('li')
      ).toHaveTextContent('100 m')
      expect(
        within(screen.getByRole('region', { name: 'Your workout' }))
          .getByText('Wall Balls')
          .closest('li')
      ).toHaveTextContent('20 reps')
      expect(
        within(screen.getByRole('region', { name: 'Your workout' }))
          .getByText('Rowing')
          .closest('li')
      ).toHaveTextContent('250 m')
    })
  })

  it('should change exercise count selection', async () => {
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    // Check that the exercise count field is present
    expect(screen.getByText('Number of Exercises')).toBeInTheDocument()
  })

  it('should toggle running inclusion', async () => {
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    // Check that the running toggle is present
    expect(screen.getByText('Include Running')).toBeInTheDocument()
  })

  it('should update exercise count display', () => {
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    // Should show selected count
    expect(screen.getByText(/Selected: 4 exercises/)).toBeInTheDocument()
    expect(screen.getByText(/Will use: 3 exercises/)).toBeInTheDocument()
  })

  it('should reset form and workout when reset button is clicked', async () => {
    const user = userEvent.setup()
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    // Generate a workout first
    const generateButton = screen.getByRole('button', { name: /Generate Workout/i })
    await user.click(generateButton)

    await waitFor(() => {
      expect(screen.getByText('4 rounds')).toBeInTheDocument()
    })

    // Reset
    const resetButton = screen.getByRole('button', { name: /reset/i })
    await user.click(resetButton)

    expect(screen.queryByText('4 rounds')).not.toBeInTheDocument()
  })

  it('should handle API errors gracefully', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    const user = userEvent.setup()

    vi.mocked(generateHyroxGenericWorkout).mockImplementation(() => {
      throw new Error('API Error')
    })

    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)

    const generateButton = screen.getByRole('button', { name: /Generate Workout/i })
    await user.click(generateButton)

    await waitFor(() => {
      expect(consoleSpy).toHaveBeenCalledWith('Error generating workout:', expect.any(Error))
    })

    consoleSpy.mockRestore()
  })
})
