import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HelpTooltip } from '@/components/HelpTooltip'

describe('HelpTooltip — visibility and interaction', () => {
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should render help tooltip button', () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('type', 'button')
  })

  it('should show tooltip on hover', async () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')

    expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()

    await user.hover(button)

    await waitFor(() => {
      expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    })
  })

  it('should hide tooltip on mouse leave', async () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')

    await user.hover(button)
    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()

    await user.unhover(button)

    await waitFor(() => {
      expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()
    })
  })

  it('should show tooltip on focus and hide on blur', async () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')

    expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()

    await user.tab()
    expect(button).toHaveFocus()

    await waitFor(() => {
      expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    })

    await user.tab()

    await waitFor(() => {
      expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()
    })
  })

  it('should hide tooltip on Escape key', async () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')

    await user.tab()
    expect(button).toHaveFocus()
    await waitFor(() => {
      expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    })

    await user.keyboard('{Escape}')

    await waitFor(() => {
      expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()
    })
  })

  it('should hide tooltip on mouse leave even after click', async () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')

    await user.hover(button)
    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()

    await user.click(button)
    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()

    await user.unhover(button)

    await waitFor(() => {
      expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()
    })
  })

  it('should handle rapid hover events', async () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')

    await user.hover(button)
    await user.unhover(button)
    await user.hover(button)

    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
  })
})

describe('HelpTooltip — accessibility and content', () => {
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('should have role="tooltip" and aria-describedby wiring', async () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')

    expect(button).not.toHaveAttribute('aria-describedby')

    await user.hover(button)

    await waitFor(() => {
      const tooltip = screen.getByRole('tooltip')
      expect(tooltip).toBeInTheDocument()
      expect(button).toHaveAttribute('aria-describedby', tooltip.id)
    })
  })

  it('should be accessible with proper ARIA attributes', () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('type', 'button')
    expect(button).toHaveAttribute('aria-label', 'More information')
  })

  it('should have proper styling classes', () => {
    render(<HelpTooltip content="Test tooltip content" />)
    const button = screen.getByRole('button')
    expect(button).toHaveClass('p-1', 'h-6', 'w-6')
  })

  it('should render custom children in tooltip', async () => {
    render(
      <HelpTooltip content="Test tooltip content">
        <div>Custom child content</div>
      </HelpTooltip>
    )
    const button = screen.getByRole('button')
    await user.hover(button)

    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    expect(screen.getByText('Custom child content')).toBeInTheDocument()
  })

  it('should handle empty content gracefully', async () => {
    render(<HelpTooltip content="" />)
    const button = screen.getByRole('button')
    await user.hover(button)
    expect(button).toBeInTheDocument()
  })

  it('should handle long content properly', async () => {
    const longContent =
      'This is a very long tooltip content that should wrap properly and be displayed in the tooltip container with appropriate styling and formatting.'
    render(<HelpTooltip content={longContent} />)
    const button = screen.getByRole('button')
    await user.hover(button)
    expect(screen.getByText(longContent)).toBeInTheDocument()
  })
})
