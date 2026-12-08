import { describe, it, expect } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import { Footer } from '@/viteapp/components/Footer'
import { Header } from '@/viteapp/components/Header'

describe('feedback navigation link', () => {
  it('links the footer to /feedback instead of a mailto', () => {
    render(<Footer />)

    expect(screen.getByRole('link', { name: 'Send feedback' })).toHaveAttribute('href', '/feedback')
    expect(screen.queryByRole('link', { name: 'Email feedback' })).toBeNull()
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull()
  })

  it('highlights Learn and marks the Send feedback item current on /feedback', () => {
    render(<Header path="/feedback" />)

    const nav = screen.getByRole('navigation', { name: 'Main navigation' })
    const learn = within(nav).getByRole('button', { name: 'Learn' })
    expect(learn.className).toContain('bg-ink')
    fireEvent.click(learn)

    const item = within(nav).getByRole('link', { name: 'Send feedback' })
    expect(item).toHaveAttribute('href', '/feedback')
    expect(item).toHaveAttribute('aria-current', 'page')
    expect(item.className).toContain('min-h-11')
  })
})
