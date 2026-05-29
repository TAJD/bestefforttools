import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import HyroxPacingCalculatorPage from '@/app/hyrox-pacing-calculator/page'

let mockSearchParamsString = ''

// Mock next/navigation — allows per-test override via mockSearchParamsString
vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
}))

describe('HyroxPacingCalculatorPage', () => {
  beforeEach(() => {
    mockSearchParamsString = ''
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('renders the page title and inputs', () => {
    render(<HyroxPacingCalculatorPage />)
    expect(screen.getByText('HYROX Race-Day Pacing Calculator')).toBeInTheDocument()
    expect(screen.getByLabelText('Hours')).toBeInTheDocument()
    expect(screen.getByLabelText('Minutes')).toBeInTheDocument()
    expect(screen.getByLabelText(/run.*station bias/i)).toBeInTheDocument()
  })

  it('renders a division selector', () => {
    render(<HyroxPacingCalculatorPage />)
    expect(screen.getByRole('combobox')).toBeInTheDocument()
  })

  it('renders 17 rows after clicking Calculate splits', async () => {
    const user = userEvent.setup()
    render(<HyroxPacingCalculatorPage />)
    await user.click(screen.getByRole('button', { name: /calculate splits/i }))
    // 17 data rows in the table (16 segments + rox)
    const rows = screen.getAllByRole('row')
    // 1 header row + 17 data rows = 18
    expect(rows).toHaveLength(18)
  })

  it('last cumulative cell equals goal time', async () => {
    const user = userEvent.setup()
    render(<HyroxPacingCalculatorPage />)

    // Set 1h 30m = 5400s → "1:30:00"
    const hoursInput = screen.getByLabelText('Hours')
    const minutesInput = screen.getByLabelText('Minutes')
    fireEvent.change(hoursInput, { target: { value: '1' } })
    fireEvent.change(minutesInput, { target: { value: '30' } })

    await user.click(screen.getByRole('button', { name: /calculate splits/i }))

    // Last cell in last data row should show the goal as cumulative
    const allCells = screen.getAllByRole('cell')
    // Last cell is the cumulative of the final row
    const lastCumulative = allCells[allCells.length - 1]
    expect(lastCumulative.textContent).toBe('1:30:00')
  })

  it('shows provisional caveat for Doubles division via share-link params', () => {
    // pd=2 = doubles (index 2 in DIVISIONS=['open','pro','doubles','adaptive'])
    mockSearchParamsString = 'pace=1&pg=5400&pb=0&pd=2'
    render(<HyroxPacingCalculatorPage />)
    expect(screen.getByRole('note')).toBeInTheDocument()
    expect(screen.getByRole('note').textContent).toContain('provisional')
  })

  it('does not show provisional caveat for Open division', async () => {
    render(<HyroxPacingCalculatorPage />)
    expect(screen.queryByRole('note')).not.toBeInTheDocument()
  })

  it('share menu is present after calculation', async () => {
    const user = userEvent.setup()
    render(<HyroxPacingCalculatorPage />)
    await user.click(screen.getByRole('button', { name: /calculate splits/i }))
    expect(screen.getByRole('button', { name: /copy share link/i })).toBeInTheDocument()
  })

  it('shows attribution note', () => {
    render(<HyroxPacingCalculatorPage />)
    expect(screen.getByText(/Pacing benchmarks based on aggregated HYROX/i)).toBeInTheDocument()
  })
})
