import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { act } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import { WorkoutTutorial } from '@/components/WorkoutTutorial'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

describe('WorkoutTutorial', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    localStorageMock.getItem.mockReturnValue(null)

    // Reset localStorage mock
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render the tutorial component', () => {
    render(<WorkoutTutorial />)

    expect(screen.getByText('How to Use the Workout Generator')).toBeInTheDocument()
    expect(
      screen.getByText(
        'New to workout generation? Follow this guide to create your perfect workout.'
      )
    ).toBeInTheDocument()
  })

  it('should expand and collapse tutorial content', async () => {
    const user = userEvent.setup()
    render(<WorkoutTutorial />)

    const buttons = screen.getAllByRole('button')
    const expandButton = buttons.find((button) => button.querySelector('svg[class*="chevron"]'))

    expect(expandButton).toBeDefined()

    // Initially collapsed
    expect(screen.queryByText('Choose Your Focus')).not.toBeInTheDocument()

    // Click to expand
    await user.click(expandButton!)

    await waitFor(() => {
      expect(screen.getByText('Choose Your Focus')).toBeInTheDocument()
      expect(screen.getByText('Select Workout Type')).toBeInTheDocument()
      expect(screen.getByText('Set Target Time')).toBeInTheDocument()
      expect(screen.getByText('Select Equipment')).toBeInTheDocument()
      expect(screen.getByText('Generate & Use')).toBeInTheDocument()
    })

    // Click to collapse
    await user.click(expandButton!)

    await waitFor(() => {
      expect(screen.queryByText('Choose Your Focus')).not.toBeInTheDocument()
    })
  })

  it('should dismiss tutorial and save to localStorage', async () => {
    const user = userEvent.setup()
    render(<WorkoutTutorial />)

    const buttons = screen.getAllByRole('button')
    const dismissButton = buttons.find((button) => button.querySelector('svg[class*="x"]'))

    expect(dismissButton).toBeDefined()
    await user.click(dismissButton!)

    expect(localStorageMock.setItem).toHaveBeenCalledWith('workoutTutorialDismissed', 'true')
    expect(screen.queryByText('How to Use the Workout Generator')).not.toBeInTheDocument()
  })

  it('should show "Show Tutorial" button when dismissed', async () => {
    localStorageMock.getItem.mockReturnValue('true')

    render(<WorkoutTutorial />)

    expect(screen.getByRole('button', { name: /show tutorial/i })).toBeInTheDocument()
    expect(screen.queryByText('How to Use the Workout Generator')).not.toBeInTheDocument()
  })

  it('should restore tutorial when "Show Tutorial" is clicked', async () => {
    const user = userEvent.setup()
    localStorageMock.getItem.mockReturnValue('true')

    render(<WorkoutTutorial />)

    const showTutorialButton = screen.getByRole('button', { name: /show tutorial/i })
    await user.click(showTutorialButton)

    expect(screen.getByText('How to Use the Workout Generator')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /show tutorial/i })).not.toBeInTheDocument()
  })

  it('should display all tutorial steps with correct content', async () => {
    const user = userEvent.setup()
    render(<WorkoutTutorial />)

    const expandButton = screen.getByRole('button', { name: /expand tutorial/i })

    await user.click(expandButton)

    // Check all steps are present
    expect(screen.getByText('Choose Your Focus')).toBeInTheDocument()
    expect(
      screen.getByText('Select what muscle groups or training style you want to target')
    ).toBeInTheDocument()
    expect(
      screen.getByText('Upper Body: Chest, shoulders, arms, and back exercises')
    ).toBeInTheDocument()

    expect(screen.getByText('Select Workout Type')).toBeInTheDocument()
    expect(screen.getByText('Choose the style and intensity of your workout')).toBeInTheDocument()
    expect(
      screen.getByText('WOD (Workout of the Day): High-intensity structured workout')
    ).toBeInTheDocument()

    expect(screen.getByText('Set Target Time')).toBeInTheDocument()
    expect(screen.getByText('Choose how long you want your workout to last')).toBeInTheDocument()

    expect(screen.getByText('Select Equipment')).toBeInTheDocument()
    expect(screen.getByText('Choose what equipment you have available')).toBeInTheDocument()

    expect(screen.getByText('Generate & Use')).toBeInTheDocument()
    expect(screen.getByText('Create your workout and start training')).toBeInTheDocument()
  })

  it('should show pro tip when expanded', async () => {
    const user = userEvent.setup()
    render(<WorkoutTutorial />)

    const expandButton = screen.getByRole('button', { name: /expand tutorial/i })

    await user.click(expandButton)

    expect(screen.getByText(/Pro Tip:/)).toBeInTheDocument()
    expect(screen.getByText(/Don't see this tutorial again/)).toBeInTheDocument()
  })

  it('should have proper accessibility attributes', () => {
    render(<WorkoutTutorial />)

    expect(screen.getByRole('button', { name: /expand tutorial/i })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /dismiss tutorial/i })).toBeInTheDocument()
  })

  it('should handle localStorage errors gracefully', () => {
    localStorageMock.getItem.mockImplementation(() => {
      throw new Error('localStorage not available')
    })

    expect(() => render(<WorkoutTutorial />)).not.toThrow()
  })

  it('should hydrate without a mismatch when localStorage is already dismissed', async () => {
    // Regression test: previously isDismissed was seeded from localStorage inside
    // the useState initializer, so a client with a pre-existing "dismissed" flag
    // rendered a different tree than the server (which always sees no window) and
    // React threw a hydration-mismatch error that broke interactivity on the page.
    localStorageMock.getItem.mockReturnValue('true')

    const serverHtml = renderToString(<WorkoutTutorial />)
    // Server always renders the full tutorial card (no window at request time).
    expect(serverHtml).toContain('How to Use the Workout Generator')

    const container = document.createElement('div')
    container.innerHTML = serverHtml
    document.body.appendChild(container)

    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {})
    try {
      await act(async () => {
        hydrateRoot(container, <WorkoutTutorial />)
      })

      const hydrationMismatch = consoleError.mock.calls.some((args) =>
        args.some((arg) => typeof arg === 'string' && /hydrat/i.test(arg))
      )
      expect(hydrationMismatch).toBe(false)

      // After mount, it syncs from localStorage and dismisses as expected.
      await waitFor(() => {
        expect(screen.getByRole('button', { name: /show tutorial/i })).toBeInTheDocument()
      })
    } finally {
      consoleError.mockRestore()
      container.remove()
    }
  })
})
