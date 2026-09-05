import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DailyWod } from '@/viteapp/pages/DailyWod'

vi.mock('@/lib/dailyWodArchive', () => ({
  getDailyWodByDate: (date: string) =>
    date === '2026-09-05' ? { dateKey: '2026-09-05', seed: 42 } : undefined,
}))

describe('DailyWod', () => {
  it('links back to the home page', () => {
    render(<DailyWod params={{ date: '2026-09-05' }} />)

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
  })

  it('renders a not-found state for an unknown date', () => {
    render(<DailyWod params={{ date: '1999-01-01' }} />)

    expect(screen.getByText('Not found')).toBeInTheDocument()
  })
})
