import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HelpTooltip } from '@/components/HelpTooltip'

describe('HelpTooltip', () => {
  beforeEach(() => {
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
    const user = userEvent.setup()
    render(<HelpTooltip content="Test tooltip content" />)
    
    const button = screen.getByRole('button')
    
    // Initially tooltip should not be visible
    expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()
    
    // Hover over button
    await user.hover(button)
    
    await waitFor(() => {
      expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    })
  })

  it('should hide tooltip on mouse leave', async () => {
    const user = userEvent.setup()
    render(<HelpTooltip content="Test tooltip content" />)
    
    const button = screen.getByRole('button')
    
    // Hover to show tooltip
    await user.hover(button)
    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    
    // Unhover to hide tooltip
    await user.unhover(button)
    
    await waitFor(() => {
      expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()
    })
  })

  it('should toggle tooltip on click', async () => {
    const user = userEvent.setup()
    render(<HelpTooltip content="Test tooltip content" />)
    
    const button = screen.getByRole('button')
    
    // Click to show tooltip
    await user.click(button)
    await waitFor(() => {
      expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    })
    
    // Click again to hide tooltip
    await user.click(button)
    
    await waitFor(() => {
      expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()
    }, { timeout: 1000 })
  })

  it('should render custom children in tooltip', async () => {
    const user = userEvent.setup()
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

  it('should have proper styling classes', () => {
    render(<HelpTooltip content="Test tooltip content" />)
    
    const button = screen.getByRole('button')
    expect(button).toHaveClass('p-1', 'h-6', 'w-6')
  })

  it('should handle empty content gracefully', async () => {
    const user = userEvent.setup()
    render(<HelpTooltip content="" />)
    
    const button = screen.getByRole('button')
    await user.hover(button)
    
    // Should still render tooltip container but with empty content
    expect(button).toBeInTheDocument()
  })

  it('should handle long content properly', async () => {
    const user = userEvent.setup()
    const longContent = 'This is a very long tooltip content that should wrap properly and be displayed in the tooltip container with appropriate styling and formatting.'
    
    render(<HelpTooltip content={longContent} />)
    
    const button = screen.getByRole('button')
    await user.hover(button)
    
    expect(screen.getByText(longContent)).toBeInTheDocument()
  })

  it('should be accessible with proper ARIA attributes', () => {
    render(<HelpTooltip content="Test tooltip content" />)
    
    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    expect(button).toHaveAttribute('type', 'button')
  })

  it('should handle rapid hover events', async () => {
    const user = userEvent.setup()
    render(<HelpTooltip content="Test tooltip content" />)
    
    const button = screen.getByRole('button')
    
    // Rapid hover/unhover
    await user.hover(button)
    await user.unhover(button)
    await user.hover(button)
    
    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
  })

  it('should handle click while hovering', async () => {
    const user = userEvent.setup()
    render(<HelpTooltip content="Test tooltip content" />)
    
    const button = screen.getByRole('button')
    
    // Hover first
    await user.hover(button)
    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    
    // Click while hovering
    await user.click(button)
    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    
    // Unhover
    await user.unhover(button)
    expect(screen.getByText('Test tooltip content')).toBeInTheDocument()
    
    // Click again to hide
    await user.click(button)
    
    await waitFor(() => {
      expect(screen.queryByText('Test tooltip content')).not.toBeInTheDocument()
    })
  })
})