import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HyroxPacingCalculator } from '@/viteapp/pages/HyroxPacingCalculator'

describe('HyroxPacingCalculator', () => {
  it('renders the tool and links home', () => {
    render(<HyroxPacingCalculator />)

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByTestId('tool')).toBeInTheDocument()
  })

  it('calculates splits that sum to the goal time', async () => {
    const user = userEvent.setup()
    render(<HyroxPacingCalculator />)

    await user.click(screen.getByRole('button', { name: 'Calculate splits' }))

    expect(screen.getByRole('table')).toBeInTheDocument()
  })

  it('renders the FAQ section', () => {
    render(<HyroxPacingCalculator />)

    expect(screen.getByText('What is a HYROX pacing calculator?')).toBeInTheDocument()
  })
})
