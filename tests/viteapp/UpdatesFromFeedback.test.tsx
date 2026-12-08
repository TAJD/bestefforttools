import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { axe } from 'vitest-axe'
import { Updates } from '@/viteapp/pages/Updates'

vi.mock('@/content/updates', () => ({
  APP_UPDATES: [
    { date: '2026-12-08', title: 'Newest', summary: 's1', changes: ['c1'], fromFeedback: true },
    { date: '2026-12-01', title: 'Older', summary: 's2', changes: ['c2'] },
  ],
}))

describe('Updates from feedback badge', () => {
  it('labels only the flagged article and keeps Latest', () => {
    render(<Updates />)
    const [first, second] = within(screen.getByRole('list', { name: 'Updates' })).getAllByRole(
      'article'
    )
    expect(within(first).getByText('You asked, we shipped')).toBeInTheDocument()
    expect(within(first).getByText('Latest')).toBeInTheDocument()
    expect(within(second).queryByText('You asked, we shipped')).not.toBeInTheDocument()
  })

  it('has no axe violations', async () => {
    const { container } = render(<Updates />)
    expect((await axe(container)).violations).toEqual([])
  })
})
