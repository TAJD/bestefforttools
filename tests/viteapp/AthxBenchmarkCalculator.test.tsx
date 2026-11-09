import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AthxBenchmarkCalculator } from '@/viteapp/pages/AthxBenchmarkCalculator'

describe('AthxBenchmarkCalculator', () => {
  it('renders the tool and links home', () => {
    render(<AthxBenchmarkCalculator />)

    const homeLinks = screen.getAllByRole('link', { name: 'Home' })
    expect(homeLinks.some((link) => link.getAttribute('href') === '/')).toBe(true)
    expect(screen.getByTestId('tool')).toBeInTheDocument()
  })

  it('renders breadcrumbs and the quick-start guide', () => {
    render(<AthxBenchmarkCalculator />)

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How This Works' })).toBeInTheDocument()
  })

  it('shows the empty state until the user enters values', () => {
    render(<AthxBenchmarkCalculator />)

    expect(screen.getByText('Enter your numbers to see your scores.')).toBeInTheDocument()
  })

  it('renders the FAQ section', () => {
    render(<AthxBenchmarkCalculator />)

    expect(screen.getByText('What is the ATHX benchmark calculator?')).toBeInTheDocument()
  })
})
