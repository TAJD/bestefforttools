import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { KettlebellComplexGenerator } from '@/viteapp/pages/KettlebellComplexGenerator'

describe('KettlebellComplexGenerator', () => {
  it('renders the tool and links home', () => {
    render(<KettlebellComplexGenerator />)

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByTestId('tool')).toBeInTheDocument()
  })

  it('renders the FAQ section', () => {
    render(<KettlebellComplexGenerator />)

    expect(screen.getByText('What is a kettlebell complex?')).toBeInTheDocument()
  })

  it('renders the software application and how-to JSON-LD', () => {
    const { container } = render(<KettlebellComplexGenerator />)

    const scripts = container.querySelectorAll('script[type="application/ld+json"]')
    const types = Array.from(scripts).map((s) => JSON.parse(s.innerHTML)['@type'])
    expect(types).toContain('SoftwareApplication')
    expect(types).toContain('HowTo')
  })
})
