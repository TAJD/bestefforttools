import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { WorkoutGeneratorPage } from '@/viteapp/pages/WorkoutGenerator'

describe('WorkoutGeneratorPage', () => {
  it('renders the generator tool and a link back home', () => {
    render(<WorkoutGeneratorPage />)

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByTestId('tool')).toBeInTheDocument()
  })

  it('renders the FAQ section', () => {
    render(<WorkoutGeneratorPage />)

    expect(screen.getByText('What is a WOD generator?')).toBeInTheDocument()
  })
})
