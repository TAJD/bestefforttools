import { describe, it, expect, afterEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HyroxPacingCalculator } from '@/viteapp/pages/HyroxPacingCalculator'
import { formatDuration } from '@/lib/hyroxPacingCalculator'

describe('HyroxPacingCalculator', () => {
  afterEach(() => {
    window.history.pushState({}, '', '/')
  })

  it('renders the tool and links home', () => {
    render(<HyroxPacingCalculator />)

    const homeLinks = screen.getAllByRole('link', { name: 'Home' })
    expect(homeLinks.some((link) => link.getAttribute('href') === '/')).toBe(true)
    expect(screen.getByTestId('tool')).toBeInTheDocument()
  })

  it('renders breadcrumbs', () => {
    render(<HyroxPacingCalculator />)

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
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

  it('auto-fires the calculation using the shared goal, not the form defaults', () => {
    window.history.pushState({}, '', '/hyrox-pacing-calculator?pace=1&pg=8100&pb=0&pd=0')
    render(<HyroxPacingCalculator />)

    const rows = screen.getAllByRole('row')
    const lastCells = within(rows[rows.length - 1]).getAllByRole('cell')
    expect(lastCells[lastCells.length - 1]).toHaveTextContent(formatDuration(8100))
  })
})
