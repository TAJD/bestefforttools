import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from 'next-themes'
import { ThemeToggle } from './theme-toggle'
import * as React from 'react'

// Mock next-themes
const mockSetTheme = vi.fn()
const mockUseTheme = vi.fn()

vi.mock('next-themes', async () => {
  const actual = await vi.importActual('next-themes')
  return {
    ...actual,
    useTheme: () => mockUseTheme(),
  }
})

const ThemeToggleWrapper = ({ children }: { children: React.ReactNode }) => (
  <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
    {children}
  </ThemeProvider>
)

describe('ThemeToggle', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockUseTheme.mockReturnValue({
      setTheme: mockSetTheme,
      theme: 'light',
    })
  })

  it('renders the theme toggle button', () => {
    render(
      <ThemeToggleWrapper>
        <ThemeToggle />
      </ThemeToggleWrapper>
    )

    const button = screen.getByRole('button')
    expect(button).toBeInTheDocument()
    expect(screen.getByText('Toggle theme')).toBeInTheDocument()
  })

  it('shows theme options when clicked', async () => {
    const user = userEvent.setup()
    
    render(
      <ThemeToggleWrapper>
        <ThemeToggle />
      </ThemeToggleWrapper>
    )

    const button = screen.getByRole('button')
    await user.click(button)

    await waitFor(() => {
      expect(screen.getByText('Light')).toBeInTheDocument()
      expect(screen.getByText('Dark')).toBeInTheDocument()
      expect(screen.getByText('System')).toBeInTheDocument()
    })
  })

  it('calls setTheme with "light" when Light option is clicked', async () => {
    const user = userEvent.setup()
    
    render(
      <ThemeToggleWrapper>
        <ThemeToggle />
      </ThemeToggleWrapper>
    )

    const button = screen.getByRole('button')
    await user.click(button)

    await waitFor(() => {
      expect(screen.getByText('Light')).toBeInTheDocument()
    })

    const lightOption = screen.getByText('Light')
    await user.click(lightOption)

    expect(mockSetTheme).toHaveBeenCalledWith('light')
  })

  it('calls setTheme with "dark" when Dark option is clicked', async () => {
    const user = userEvent.setup()
    
    render(
      <ThemeToggleWrapper>
        <ThemeToggle />
      </ThemeToggleWrapper>
    )

    const button = screen.getByRole('button')
    await user.click(button)

    await waitFor(() => {
      expect(screen.getByText('Dark')).toBeInTheDocument()
    })

    const darkOption = screen.getByText('Dark')
    await user.click(darkOption)

    expect(mockSetTheme).toHaveBeenCalledWith('dark')
  })

  it('calls setTheme with "system" when System option is clicked', async () => {
    const user = userEvent.setup()
    
    render(
      <ThemeToggleWrapper>
        <ThemeToggle />
      </ThemeToggleWrapper>
    )

    const button = screen.getByRole('button')
    await user.click(button)

    await waitFor(() => {
      expect(screen.getByText('System')).toBeInTheDocument()
    })

    const systemOption = screen.getByText('System')
    await user.click(systemOption)

    expect(mockSetTheme).toHaveBeenCalledWith('system')
  })

  it('handles mounting state properly', () => {
    // This test verifies the component can handle mounted state
    render(
      <ThemeToggleWrapper>
        <ThemeToggle />
      </ThemeToggleWrapper>
    )

    // Component should render after mounting
    expect(screen.getByRole('button')).toBeInTheDocument()
  })

  it('has proper dropdown styling for light/dark themes', async () => {
    const user = userEvent.setup()
    
    render(
      <ThemeToggleWrapper>
        <ThemeToggle />
      </ThemeToggleWrapper>
    )

    const button = screen.getByRole('button')
    await user.click(button)

    await waitFor(() => {
      const dropdown = screen.getByRole('menu')
      expect(dropdown).toHaveClass('bg-white', 'dark:bg-gray-800')
    })
  })

  it('shows correct icons for light/dark themes', () => {
    render(
      <ThemeToggleWrapper>
        <ThemeToggle />
      </ThemeToggleWrapper>
    )

    // Should show sun icon for light theme (default)
    const sunIcon = document.querySelector('.lucide-sun')
    const moonIcon = document.querySelector('.lucide-moon')
    
    expect(sunIcon).toBeInTheDocument()
    expect(moonIcon).toBeInTheDocument()
  })
})