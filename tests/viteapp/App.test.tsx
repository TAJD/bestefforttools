import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { App } from '@/viteapp/App'

describe('App', () => {
  it('renders the header, footer, and skip link around the routed page', () => {
    render(<App path="/about" />)

    expect(screen.getByRole('link', { name: 'Skip to main content' })).toHaveAttribute(
      'href',
      '#main-content'
    )
    expect(screen.getByRole('banner')).toBeInTheDocument()
    expect(screen.getByRole('contentinfo')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'About Iron Volume' })).toBeInTheDocument()
  })

  it('marks the current page as active in the main navigation', () => {
    render(<App path="/goals" />)

    expect(screen.getByRole('link', { name: 'Goals' })).toHaveAttribute('aria-current', 'page')
  })

  it('renders a 404 for an unmatched path', () => {
    render(<App path="/nonexistent-route" />)

    expect(screen.getByRole('heading', { name: '404' })).toBeInTheDocument()
  })
})
