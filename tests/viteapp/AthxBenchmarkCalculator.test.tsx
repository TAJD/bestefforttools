import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { AthxBenchmarkCalculator } from '@/viteapp/pages/AthxBenchmarkCalculator'

describe('AthxBenchmarkCalculator', () => {
  it('renders the tool and links home', () => {
    render(<AthxBenchmarkCalculator />)

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByTestId('tool')).toBeInTheDocument()
  })

  it('shows the endurance score from default pace inputs', () => {
    render(<AthxBenchmarkCalculator />)

    expect(screen.getByText('Your scores')).toBeInTheDocument()
  })

  it('renders the FAQ section', () => {
    render(<AthxBenchmarkCalculator />)

    expect(screen.getByText('What is the ATHX benchmark calculator?')).toBeInTheDocument()
  })
})
