import { describe, it, expect, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { AthxBenchmarkCalculator } from '@/viteapp/pages/AthxBenchmarkCalculator'
import { DEFAULT_INPUTS, encodeAthxState } from '@/lib/athx/urlState'

function zoneText(heading: string): string {
  const h = screen.queryByRole('heading', { name: heading })
  return h?.closest('.rounded-none')?.textContent ?? ''
}
const enduranceScored = () => /\d\.\d{3} km/.test(zoneText('Endurance zone'))
const metconScored = () => /\d+:\d{2}/.test(zoneText('MetCon X zone'))

describe('IV-343: ATHX only scores zones the user has entered', () => {
  afterEach(() => {
    window.history.replaceState(null, '', '/')
  })

  it('shows the empty state and no share bar on a fresh load', () => {
    render(<AthxBenchmarkCalculator />)
    expect(screen.getByText('Enter your numbers to see your scores.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /copy share link/i })).not.toBeInTheDocument()
  })

  it('scores endurance only after it is edited, and skips an untouched MetCon', async () => {
    const user = userEvent.setup()
    render(<AthxBenchmarkCalculator />)
    const run = document.getElementById('run-pace-sec') as HTMLInputElement
    await user.clear(run)
    await user.type(run, '40')
    await user.tab()
    expect(screen.getByText('Your scores')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /copy share link/i })).toBeInTheDocument()
    expect(enduranceScored()).toBe(true)
    expect(metconScored()).toBe(false)

    await user.click(screen.getByRole('button', { name: /add metcon scores/i }))
    expect(metconScored()).toBe(false)
    const box = document.getElementById('box-rate') as HTMLInputElement
    await user.clear(box)
    await user.type(box, '12')
    await user.tab()
    expect(metconScored()).toBe(true)
  })

  it('a shared link with only default endurance/MetCon values shows no made-up scores', () => {
    const shared = { ...DEFAULT_INPUTS, lifts: { ...DEFAULT_INPUTS.lifts, press1RM: 60 } }
    window.history.replaceState(null, '', `/athx-benchmark-calculator?${encodeAthxState(shared)}`)
    render(<AthxBenchmarkCalculator />)
    expect(screen.getByText('Your scores')).toBeInTheDocument()
    expect(metconScored()).toBe(false)
    expect(enduranceScored()).toBe(false)
  })
})
