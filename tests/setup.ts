import '@testing-library/jest-dom'
import { configure } from '@testing-library/react'

configure({ asyncUtilTimeout: 5000 })

// Mock next/navigation
import { vi } from 'vitest'

// Suppress console errors during tests (but keep console.warn, console.info, console.log)
const originalConsoleError = console.error
console.error = (...args: any[]) => {
  // Suppress expected API error messages during tests
  const message = args[0]?.toString() || ''
  if (
    message.includes('Error generating workout:') ||
    message.includes('Error generating Hyrox workout:') ||
    message.includes('SyntaxError: Unexpected token') ||
    message.includes('Missing required fields')
  ) {
    return // Suppress these expected error messages
  }
  // Allow other console.error messages to show
  originalConsoleError(...args)
}

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
    prefetch: vi.fn(),
  }),
  useSearchParams: () => ({
    get: vi.fn(),
  }),
  usePathname: () => '/',
}))

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock localStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
}
Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
})

// Mock ResizeObserver
class ResizeObserverMock {
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
}

global.ResizeObserver = ResizeObserverMock

// jsdom doesn't implement scrollTo
window.scrollTo = vi.fn() as unknown as typeof window.scrollTo
Element.prototype.scrollTo = vi.fn() as unknown as typeof Element.prototype.scrollTo

// Mock document.documentElement.classList
const classListMock = {
  add: vi.fn(),
  remove: vi.fn(),
  contains: vi.fn(),
  toggle: vi.fn(),
  [Symbol.iterator]: function* () {},
}
Object.defineProperty(document.documentElement, 'classList', {
  value: classListMock,
  writable: true,
})
