import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { ThemeProvider } from './theme-provider'

// Mock next-themes
const mockThemeProvider = vi.fn()
vi.mock('next-themes', () => ({
  ThemeProvider: (props: Record<string, unknown>) => mockThemeProvider(props),
}))

describe('ThemeProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockThemeProvider.mockImplementation(({ children }) => (
      <div data-testid="theme-provider">{children}</div>
    ))
  })

  it('renders children correctly', () => {
    render(
      <ThemeProvider>
        <div>Test Content</div>
      </ThemeProvider>
    )

    expect(screen.getByText('Test Content')).toBeInTheDocument()
    expect(screen.getByTestId('theme-provider')).toBeInTheDocument()
  })

  it('passes correct props to NextThemesProvider', () => {
    render(
      <ThemeProvider
        attribute="class"
        defaultTheme="system"
        enableSystem={true}
        disableTransitionOnChange={true}
      >
        <div>Test Content</div>
      </ThemeProvider>
    )

    expect(mockThemeProvider).toHaveBeenCalledWith({
      attribute: 'class',
      defaultTheme: 'system',
      enableSystem: true,
      disableTransitionOnChange: true,
      children: expect.any(Object),
    })
  })

  it('passes through additional props', () => {
    render(
      <ThemeProvider
        attribute="class"
        defaultTheme="light"
      >
        <div>Test Content</div>
      </ThemeProvider>
    )

    expect(mockThemeProvider).toHaveBeenCalledWith({
      attribute: 'class',
      defaultTheme: 'light',
      children: expect.any(Object),
    })
  })

  it('handles no additional props', () => {
    render(
      <ThemeProvider>
        <div>Test Content</div>
      </ThemeProvider>
    )

    expect(mockThemeProvider).toHaveBeenCalledWith({
      children: expect.any(Object),
    })
  })
})