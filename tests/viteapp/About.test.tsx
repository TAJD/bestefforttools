import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { About } from '@/viteapp/pages/About'

describe('About', () => {
  it('links to the workout generator', () => {
    render(<About />)

    expect(screen.getByRole('link', { name: 'Generate Your First Workout' })).toHaveAttribute(
      'href',
      '/workout-generator'
    )
  })

  it('renders the organization JSON-LD', () => {
    const { container } = render(<About />)

    const script = container.querySelector('script[type="application/ld+json"]')
    expect(script).not.toBeNull()
    expect(JSON.parse(script!.innerHTML)).toMatchObject({ '@type': 'Organization' })
  })
})
