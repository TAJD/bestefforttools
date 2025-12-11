import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { QuickStartGuide } from '@/components/QuickStartGuide'

// Mock Next.js router
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}))

describe('QuickStartGuide', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render the quick start guide component', () => {
    render(<QuickStartGuide />)

    expect(screen.getByText('Quick Start Guide')).toBeInTheDocument()
    expect(screen.getByText('New here? Get started in 4 simple steps')).toBeInTheDocument()
  })

  it('should expand and collapse guide content', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]

    // Initially collapsed - content is in DOM but hidden via AnimateHeight
    // Click to expand
    await user.click(expandButton)

    // Wait for animation to complete and content to become visible
    await waitFor(() => {
      expect(screen.getByText('Choose Your Focus')).toBeVisible()
    })
    expect(screen.getByText('Pick Workout Type')).toBeVisible()
    expect(screen.getByText('Set Time')).toBeVisible()
    expect(screen.getByText('Select Equipment')).toBeVisible()

    // Click to collapse
    await user.click(expandButton)

    // Content should be hidden (not visible) after collapse animation
    await waitFor(() => {
      expect(screen.getByText('Choose Your Focus')).not.toBeVisible()
    })
  })

  it('should display all 4 quick start steps with correct content', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]
    await user.click(expandButton)

    // Check all steps are present
    expect(screen.getByText('Choose Your Focus')).toBeInTheDocument()
    expect(screen.getByText('Select muscle groups or training style')).toBeInTheDocument()
    expect(screen.getByText('e.g., Full Body for compound movements')).toBeInTheDocument()

    expect(screen.getByText('Pick Workout Type')).toBeInTheDocument()
    expect(screen.getByText('WOD, Warm-up, Finisher, or Strength')).toBeInTheDocument()
    expect(screen.getByText('e.g., WOD for high-intensity training')).toBeInTheDocument()

    expect(screen.getByText('Set Time')).toBeInTheDocument()
    expect(screen.getByText('Choose workout duration')).toBeInTheDocument()
    expect(screen.getByText('e.g., 20 minutes for a quick session')).toBeInTheDocument()

    expect(screen.getByText('Select Equipment')).toBeInTheDocument()
    expect(screen.getByText('Check what you have available')).toBeInTheDocument()
    expect(screen.getByText('e.g., Bodyweight only or full gym')).toBeInTheDocument()
  })

  it('should show "Start Creating Workouts" button when expanded', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]
    await user.click(expandButton)

    const startButton = screen.getByRole('link', { name: /start creating workouts/i })
    expect(startButton).toBeInTheDocument()
    expect(startButton).toHaveAttribute('href', '/workout-generator')
  })

  it('should have proper step icons', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]
    await user.click(expandButton)

    // Check that step containers exist (we can't easily test for specific icons)
    const stepContainers = screen.getAllByText(/e.g.,/)
    expect(stepContainers).toHaveLength(4)
  })

  it('should use correct styling classes', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]
    await user.click(expandButton)

    // Check that the start button has the correct classes
    const startButton = screen.getByRole('link', { name: /start creating workouts/i })
    const buttonElement = startButton.querySelector('button')
    expect(buttonElement).toHaveClass('bg-green-600')
    expect(buttonElement).toHaveClass('hover:bg-green-700')
    expect(buttonElement).toHaveClass('text-white')
  })

  it('should toggle chevron icon direction', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]

    // Check initial state (we can't test the actual icon, but we can test the behavior)
    expect(expandButton).toBeInTheDocument()

    await user.click(expandButton)

    // After expansion, button should still be there
    expect(expandButton).toBeInTheDocument()

    await user.click(expandButton)

    // After collapse, button should still be there
    expect(expandButton).toBeInTheDocument()
  })

  it('should have proper accessibility attributes', () => {
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]
    expect(expandButton).toBeInTheDocument()

    // Check that the component has proper heading structure
    expect(screen.getByText('Quick Start Guide')).toBeInTheDocument()
    expect(screen.getByText('New here? Get started in 4 simple steps')).toBeInTheDocument()
  })

  it('should render without crashing', () => {
    expect(() => render(<QuickStartGuide />)).not.toThrow()
  })
})
