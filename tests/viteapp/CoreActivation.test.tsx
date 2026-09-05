import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { CoreActivationPage } from '@/viteapp/pages/CoreActivation'

describe('CoreActivation', () => {
  it('renders the tool and links home', () => {
    render(<CoreActivationPage />)

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByTestId('tool')).toBeInTheDocument()
  })

  it('renders the FAQ section', () => {
    render(<CoreActivationPage />)

    expect(screen.getByText('What is a core activation exercise?')).toBeInTheDocument()
  })

  it('renders the software application JSON-LD', () => {
    const { container } = render(<CoreActivationPage />)

    const scripts = container.querySelectorAll('script[type="application/ld+json"]')
    const types = Array.from(scripts).map((s) => JSON.parse(s.innerHTML)['@type'])
    expect(types).toContain('SoftwareApplication')
    expect(types).toContain('BreadcrumbList')
    expect(types).toContain('HowTo')
    expect(types).toContain('FAQPage')
  })
})
