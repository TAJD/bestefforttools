import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Footer } from '@/viteapp/components/Footer'
import { groupIsActive, navigationGroups, navigationItems } from '@/config/navigation'

describe('feedback navigation link', () => {
  it('links the footer to /feedback instead of a mailto', () => {
    render(<Footer />)

    expect(screen.getByRole('link', { name: 'Send feedback' })).toHaveAttribute('href', '/feedback')
    expect(screen.queryByRole('link', { name: 'Email feedback' })).toBeNull()
    expect(document.querySelector('a[href^="mailto:"]')).toBeNull()
  })

  it('puts Send feedback last in the Learn group and highlights it on /feedback', () => {
    const learn = navigationGroups.find((group) => group.label === 'Learn')!

    expect(learn.items[learn.items.length - 1]).toEqual({
      href: '/feedback',
      label: 'Send feedback',
    })
    expect(groupIsActive(learn, '/feedback')).toBe(true)
  })

  it('keeps /feedback out of the home tool grid', () => {
    expect(navigationItems.map((item) => item.href)).not.toContain('/feedback')
  })
})
