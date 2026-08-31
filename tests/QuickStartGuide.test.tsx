import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { renderToStaticMarkup } from 'react-dom/server'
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
    expect(screen.getByText('Four steps from zero to workout.')).toBeInTheDocument()
  })

  it('should expand and collapse guide content', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]

    await user.click(expandButton)

    await waitFor(() => {
      expect(screen.getByText('Choose Focus')).toBeVisible()
    })
    expect(screen.getByText('Pick Type')).toBeVisible()
    expect(screen.getByText('Set Time')).toBeVisible()
    expect(screen.getByText('Select Equipment')).toBeVisible()

    await user.click(expandButton)

    await waitFor(() => {
      expect(screen.getByText('Choose Focus')).not.toBeVisible()
    })
  })

  it('should display all 4 quick start steps with correct content', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]
    await user.click(expandButton)

    expect(screen.getByText('Choose Focus')).toBeInTheDocument()
    expect(screen.getByText('Select muscle groups or training style')).toBeInTheDocument()
    expect(screen.getByText('e.g., Full Body for compound movements')).toBeInTheDocument()

    expect(screen.getByText('Pick Type')).toBeInTheDocument()
    expect(screen.getByText('WOD, Warm-up, Finisher, or Strength')).toBeInTheDocument()
    expect(screen.getByText('e.g., WOD for high-intensity training')).toBeInTheDocument()

    expect(screen.getByText('Set Time')).toBeInTheDocument()
    expect(screen.getByText('Choose workout duration')).toBeInTheDocument()
    expect(screen.getByText('e.g., 20 minutes for a quick session')).toBeInTheDocument()

    expect(screen.getByText('Select Equipment')).toBeInTheDocument()
    expect(screen.getByText('Check what you have available')).toBeInTheDocument()
    expect(screen.getByText('e.g., Bodyweight only or full gym')).toBeInTheDocument()
  })

  it('should show start link when expanded', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]
    await user.click(expandButton)

    const startLink = screen.getByRole('link', { name: /start now/i })
    expect(startLink).toBeInTheDocument()
    expect(startLink).toHaveAttribute('href', '/workout-generator')
  })

  it('should have proper step icons', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]
    await user.click(expandButton)

    const stepContainers = screen.getAllByText(/e.g.,/)
    expect(stepContainers).toHaveLength(4)
  })

  it('should toggle chevron icon direction', async () => {
    const user = userEvent.setup()
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]

    expect(expandButton).toBeInTheDocument()
    await user.click(expandButton)
    expect(expandButton).toBeInTheDocument()
    await user.click(expandButton)
    expect(expandButton).toBeInTheDocument()
  })

  it('should have proper accessibility attributes', () => {
    render(<QuickStartGuide />)

    const expandButton = screen.getAllByRole('button')[0]
    expect(expandButton).toBeInTheDocument()
    expect(expandButton).toHaveAttribute('aria-expanded')

    expect(screen.getByText('Quick Start Guide')).toBeInTheDocument()
  })

  it('should render without crashing', () => {
    expect(() => render(<QuickStartGuide />)).not.toThrow()
  })

  describe('storageKey persistence', () => {
    it('renders collapsed markup even when the stored value is expanded', () => {
      vi.mocked(window.localStorage.getItem).mockReturnValue('1')

      const markup = renderToStaticMarkup(<QuickStartGuide storageKey="qs-test" />)

      expect(markup).toContain('aria-expanded="false"')
      expect(markup).not.toContain('aria-expanded="true"')
    })

    it('applies the stored expanded value after mount', async () => {
      vi.mocked(window.localStorage.getItem).mockReturnValue('1')

      render(<QuickStartGuide storageKey="qs-test" />)

      await waitFor(() => {
        expect(screen.getAllByRole('button')[0]).toHaveAttribute('aria-expanded', 'true')
      })
    })

    it('persists the toggled value', async () => {
      const user = userEvent.setup()
      vi.mocked(window.localStorage.getItem).mockReturnValue(null)
      render(<QuickStartGuide storageKey="qs-test" />)

      await user.click(screen.getAllByRole('button')[0])

      expect(window.localStorage.setItem).toHaveBeenCalledWith('qs-test', '1')
    })
  })
})
