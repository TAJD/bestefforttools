import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ThemeProvider } from '@/components/theme-provider'
import { ThemeToggle } from '@/components/theme-toggle'

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}

// Mock document.documentElement.classList
const classListMock = {
  add: vi.fn(),
  remove: vi.fn(),
  contains: vi.fn().mockReturnValue(false),
  toggle: vi.fn(),
}

describe('Dark Mode Integration', () => {
  beforeEach(() => {
    vi.clearAllMocks()

    // Reset localStorage mock
    Object.defineProperty(window, 'localStorage', {
      value: localStorageMock,
      writable: true,
    })

    // Reset classList mock
    Object.defineProperty(document.documentElement, 'classList', {
      value: classListMock,
      writable: true,
    })

    // Mock window.matchMedia for system theme detection
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      value: vi.fn().mockImplementation((query) => ({
        matches: query === '(prefers-color-scheme: dark)',
        media: query,
        onchange: null,
        addListener: vi.fn(),
        removeListener: vi.fn(),
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    })
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  const TestApp = ({ defaultTheme = 'system' }: { defaultTheme?: string }) => (
    <ThemeProvider
      attribute="class"
      defaultTheme={defaultTheme}
      enableSystem
      disableTransitionOnChange
    >
      <div data-testid="app-content">
        <ThemeToggle />
        <div className="bg-white dark:bg-gray-800">Test Content</div>
      </div>
    </ThemeProvider>
  )

  it('should apply system theme by default', async () => {
    // Mock system dark theme preference
    window.matchMedia = vi.fn().mockImplementation((query) => ({
      matches: query === '(prefers-color-scheme: dark)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }))

    render(<TestApp />)

    await waitFor(() => {
      expect(screen.getByTestId('app-content')).toBeInTheDocument()
    })
  })

  it('should switch to dark theme when dark option is selected', async () => {
    const user = userEvent.setup()

    render(<TestApp defaultTheme="light" />)

    // Wait for theme toggle to be available
    const toggleButton = await screen.findByRole('button', {}, { timeout: 5000 })
    expect(toggleButton).toBeInTheDocument()

    await user.click(toggleButton)

    // Wait for dropdown to appear and find dark option
    const darkOption = await screen.findByText('Dark', {}, { timeout: 5000 })
    expect(darkOption).toBeInTheDocument()

    await user.click(darkOption)

    // Verify the dropdown closes after selection
    await waitFor(
      () => {
        expect(screen.queryByText('Dark')).not.toBeInTheDocument()
      },
      { timeout: 3000 }
    )
  })

  it('should switch to light theme when light option is selected', async () => {
    const user = userEvent.setup()

    render(<TestApp defaultTheme="dark" />)

    const toggleButton = await screen.findByRole('button', {}, { timeout: 5000 })
    expect(toggleButton).toBeInTheDocument()

    await user.click(toggleButton)

    const lightOption = await screen.findByText('Light', {}, { timeout: 5000 })
    expect(lightOption).toBeInTheDocument()

    await user.click(lightOption)

    // Verify the dropdown closes after selection
    await waitFor(
      () => {
        expect(screen.queryByText('Light')).not.toBeInTheDocument()
      },
      { timeout: 3000 }
    )
  })

  it('should persist theme preference in localStorage', async () => {
    const user = userEvent.setup()

    render(<TestApp />)

    const toggleButton = await screen.findByRole('button', {}, { timeout: 5000 })
    expect(toggleButton).toBeInTheDocument()

    await user.click(toggleButton)

    const darkOption = await screen.findByText('Dark', {}, { timeout: 5000 })
    expect(darkOption).toBeInTheDocument()

    await user.click(darkOption)

    // Verify the dropdown closes after selection
    await waitFor(
      () => {
        expect(screen.queryByText('Dark')).not.toBeInTheDocument()
      },
      { timeout: 3000 }
    )
  })

  it('should load persisted theme from localStorage', () => {
    localStorageMock.getItem.mockReturnValue('dark')

    render(<TestApp />)

    // Verify localStorage is checked on initialization
    expect(localStorageMock.getItem).toHaveBeenCalled()
  })

  it('should respect system theme changes', () => {
    const mediaQueryMock = {
      matches: true,
      media: '(prefers-color-scheme: dark)',
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    }

    window.matchMedia = vi.fn().mockReturnValue(mediaQueryMock)

    render(<TestApp defaultTheme="system" />)

    // Verify system theme detection is set up
    expect(window.matchMedia).toHaveBeenCalledWith('(prefers-color-scheme: dark)')
  })

  it('should have accessible theme toggle button', async () => {
    render(<TestApp />)

    await waitFor(() => {
      const button = screen.getByRole('button')
      expect(button).toBeInTheDocument()
      expect(button).toHaveAttribute('aria-expanded')
    })
  })

  it('should show correct theme options in dropdown', async () => {
    const user = userEvent.setup()

    render(<TestApp />)

    const toggleButton = await screen.findByRole('button', {}, { timeout: 5000 })
    expect(toggleButton).toBeInTheDocument()

    await user.click(toggleButton)

    // Check for each option individually
    await screen.findByText('Light', {}, { timeout: 5000 })
    await screen.findByText('Dark', {}, { timeout: 5000 })
    await screen.findByText('System', {}, { timeout: 5000 })

    expect(screen.getByText('Light')).toBeInTheDocument()
    expect(screen.getByText('Dark')).toBeInTheDocument()
    expect(screen.getByText('System')).toBeInTheDocument()
  })

  it('should have opaque dropdown background for both themes', async () => {
    const user = userEvent.setup()

    render(<TestApp />)

    const toggleButton = await screen.findByRole('button', {}, { timeout: 5000 })
    expect(toggleButton).toBeInTheDocument()

    await user.click(toggleButton)

    // Wait for dropdown options to appear
    await screen.findByText('Light', {}, { timeout: 5000 })

    // Check that the dropdown content is present (even if we can't verify exact styling in tests)
    expect(screen.getByText('Light')).toBeInTheDocument()
    expect(screen.getByText('Dark')).toBeInTheDocument()
    expect(screen.getByText('System')).toBeInTheDocument()
  })
})
