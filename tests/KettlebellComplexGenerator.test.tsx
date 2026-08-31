import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { KettlebellComplexGenerator } from '@/components/KettlebellComplexGenerator'

const axeOptions = { rules: { 'color-contrast': { enabled: false } } }

const renderGenerator = (
  props: Partial<React.ComponentProps<typeof KettlebellComplexGenerator>> = {}
) => render(<KettlebellComplexGenerator initialSeed="abc123" {...props} />)

describe('KettlebellComplexGenerator', () => {
  it('renders a complex on first paint rather than an empty tool', () => {
    renderGenerator()
    const sequence = screen.getByRole('list', { name: /the sequence/i })
    expect(within(sequence).getAllByRole('listitem').length).toBeGreaterThanOrEqual(3)
  })

  it('renders the same complex for the same seed', () => {
    const { unmount } = renderGenerator()
    const first = screen.getByRole('heading', { level: 2, name: /^The / }).textContent
    unmount()
    renderGenerator()
    expect(screen.getByRole('heading', { level: 2, name: /^The / }).textContent).toBe(first)
  })

  it('describes the bell path for screen readers', () => {
    renderGenerator()
    const trail = screen.getByRole('img')
    expect(trail).toHaveAttribute('aria-label', expect.stringContaining('Bell path'))
    expect(trail.getAttribute('aria-label')).toMatch(/lowered to ground/)
  })

  it('announces a regenerated complex in a live region', async () => {
    const user = userEvent.setup()
    const { container } = renderGenerator()
    const live = container.querySelector('[aria-live="polite"]')
    expect(live?.textContent).toMatch(/generated/i)

    await user.click(screen.getByRole('button', { name: /generate complex/i }))
    expect(live?.textContent).toMatch(/generated/i)
  })

  it('honours a length chosen through the controls', async () => {
    const user = userEvent.setup()
    renderGenerator()
    await user.click(screen.getByRole('radio', { name: '5' }))
    await user.click(screen.getByRole('button', { name: /generate complex/i }))
    const sequence = screen.getByRole('list', { name: /the sequence/i })
    expect(within(sequence).getAllByRole('listitem')).toHaveLength(5)
  })

  it('says so plainly when the exclusions admit no legal complex', () => {
    renderGenerator({ initialSetup: { exclude: ['ballistic'] } })
    const alert = screen.getByRole('alert')
    expect(alert).toHaveTextContent(/no complex/i)
    expect(screen.queryByRole('heading', { name: /the sequence/i })).not.toBeInTheDocument()
  })

  it('has no detectable accessibility violations', async () => {
    const { container } = renderGenerator()
    const results = await axe(container, axeOptions)
    expect(results.violations).toEqual([])
  })
})
