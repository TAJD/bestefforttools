import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { InteractiveTutorial, TutorialLauncher } from '@/components/InteractiveTutorial'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

describe('InteractiveTutorial', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    
    // Reset localStorage mock
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render when isOpen is true', () => {
    render(<InteractiveTutorial isOpen={true} onClose={() => {}} />)
    
    expect(screen.getByText('Welcome to Workout Generator!')).toBeInTheDocument()
    expect(screen.getByText('Step 1 of 7')).toBeInTheDocument()
  })

  it('should not render when isOpen is false', () => {
    render(<InteractiveTutorial isOpen={false} onClose={() => {}} />)
    
    expect(screen.queryByText('Welcome to Workout Generator!')).not.toBeInTheDocument()
  })

  it('should navigate through tutorial steps', async () => {
    const user = userEvent.setup()
    render(<InteractiveTutorial isOpen={true} onClose={() => {}} />)
    
    // First step
    expect(screen.getByText('Welcome to Workout Generator!')).toBeInTheDocument()
    expect(screen.getByText('Step 1 of 7')).toBeInTheDocument()
    
    // Click next
    const nextButton = screen.getByRole('button', { name: /get started/i })
    await user.click(nextButton)
    
    // Second step
    expect(screen.getByText('Step 1: Choose Your Focus')).toBeInTheDocument()
    expect(screen.getByText('Step 2 of 7')).toBeInTheDocument()
    
    // Click next again
    const nextButton2 = screen.getByRole('button', { name: /next/i })
    await user.click(nextButton2)
    
    // Third step
    expect(screen.getByText('Step 2: Select Workout Type')).toBeInTheDocument()
    expect(screen.getByText('Step 3 of 7')).toBeInTheDocument()
  })

  it('should allow going back to previous steps', async () => {
    const user = userEvent.setup()
    render(<InteractiveTutorial isOpen={true} onClose={() => {}} />)
    
    // Navigate to step 2
    const nextButton = screen.getByRole('button', { name: /get started/i })
    await user.click(nextButton)
    
    expect(screen.getByText('Step 1: Choose Your Focus')).toBeInTheDocument()
    
    // Click previous
    const prevButton = screen.getByRole('button', { name: /previous/i })
    await user.click(prevButton)
    
    // Back to step 1
    expect(screen.getByText('Welcome to Workout Generator!')).toBeInTheDocument()
  })

  it('should close tutorial when X button is clicked', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<InteractiveTutorial isOpen={true} onClose={onClose} />)
    
    const buttons = screen.getAllByRole('button')
    const closeButton = buttons.find(button => button.querySelector('svg[class*="x"]'))
    expect(closeButton).toBeDefined()
    
    await user.click(closeButton!)
    
    await waitFor(() => {
      expect(onClose).toHaveBeenCalled()
    })
  })

  it('should skip tutorial and save to localStorage', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<InteractiveTutorial isOpen={true} onClose={onClose} />)
    
    const skipButton = screen.getByRole('button', { name: /skip tutorial/i })
    await user.click(skipButton)
    
    expect(localStorageMock.setItem).toHaveBeenCalledWith('tutorialCompleted', 'true')
    
    await waitFor(() => {
      expect(onClose).toHaveBeenCalled()
    })
  })

  it('should complete tutorial on final step', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<InteractiveTutorial isOpen={true} onClose={onClose} />)
    
    // Navigate to final step
    for (let i = 0; i < 6; i++) {
      const nextButton = screen.getByRole('button', { name: /get started|next/i })
      await user.click(nextButton)
    }
    
    // Final step
    expect(screen.getByText('You\'re All Set!')).toBeInTheDocument()
    expect(screen.getByText('Step 7 of 7')).toBeInTheDocument()
    
    const finishButton = screen.getByRole('button', { name: /start working out/i })
    await user.click(finishButton)
    
    await waitFor(() => {
      expect(onClose).toHaveBeenCalled()
    })
  })

  it('should show progress bar correctly', async () => {
    const user = userEvent.setup()
    const onClose = vi.fn()
    render(<InteractiveTutorial isOpen={true} onClose={onClose} />)
    
    // Check initial progress (step 1)
    expect(screen.getByText('Step 1 of 7')).toBeInTheDocument()
    
    // Navigate to step 2
    const nextButton = screen.getByRole('button', { name: /get started/i })
    await user.click(nextButton)
    
    // Check progress updated
    expect(screen.getByText('Step 2 of 7')).toBeInTheDocument()
  })

  it('should display all tutorial steps content', async () => {
    const user = userEvent.setup()
    render(<InteractiveTutorial isOpen={true} onClose={() => {}} />)
    
    const stepContents = [
      'Welcome to Workout Generator!',
      'Step 1: Choose Your Focus',
      'Step 2: Select Workout Type',
      'Step 3: Set Your Time',
      'Step 4: Available Equipment',
      'Step 5: Generate Your Workout',
      'You\'re All Set!'
    ]
    
    for (let i = 0; i < stepContents.length; i++) {
      expect(screen.getByText(stepContents[i])).toBeInTheDocument()
      
      if (i < stepContents.length - 1) {
        const nextButton = screen.getByRole('button', { name: /get started|next/i })
        await user.click(nextButton)
      }
    }
  })
})

describe('TutorialLauncher', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    
    // Reset localStorage mock
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render tutorial launcher button', () => {
    render(<TutorialLauncher />)
    
    expect(screen.getByRole('button', { name: /take interactive tour/i })).toBeInTheDocument()
  })

  it('should open tutorial when button is clicked', async () => {
    const user = userEvent.setup()
    render(<TutorialLauncher />)
    
    const launchButton = screen.getByRole('button', { name: /take interactive tour/i })
    await user.click(launchButton)
    
    expect(screen.getByText('Welcome to Workout Generator!')).toBeInTheDocument()
  })

  it('should close tutorial when tutorial is closed', async () => {
    const user = userEvent.setup()
    render(<TutorialLauncher />)
    
    const launchButton = screen.getByRole('button', { name: /take interactive tour/i })
    await user.click(launchButton)
    
    // Tutorial should be open
    expect(screen.getByText('Welcome to Workout Generator!')).toBeInTheDocument()
    
    // Close tutorial
    const buttons = screen.getAllByRole('button')
    const closeButton = buttons.find(button => button.querySelector('svg[class*="x"]'))
    expect(closeButton).toBeDefined()
    
    await user.click(closeButton!)
    
    await waitFor(() => {
      expect(screen.queryByText('Welcome to Workout Generator!')).not.toBeInTheDocument()
    })
  })

  it('should handle localStorage errors gracefully', () => {
    // Temporarily mock console.error to suppress expected error messages
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    
    localStorageMock.getItem.mockImplementation(() => {
      throw new Error('localStorage not available')
    })
    
    expect(() => render(<TutorialLauncher />)).not.toThrow()
    
    consoleSpy.mockRestore()
  })

  it('should have proper accessibility attributes', () => {
    render(<TutorialLauncher />)
    
    const launchButton = screen.getByRole('button', { name: /take interactive tour/i })
    expect(launchButton).toBeInTheDocument()
    expect(launchButton).toHaveAttribute('type', 'button')
  })
})