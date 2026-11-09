import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Home } from '@/viteapp/pages/Home'
import { getDailyKettlebellComplex } from '@/lib/dailyKettlebellComplex'
import { getDailyKettlebellSnapshot, listDailyKettlebellDates } from '@/lib/dailyKettlebellStore'

const FIXTURE = {
  ...getDailyKettlebellComplex('2026-09-04'),
  generatedAt: '2026-09-04T00:05:00Z',
  generatorVersion: 'test',
}

vi.mock('@/lib/dailyKettlebellStore', () => ({
  getDailyKettlebellSnapshot: vi.fn((date: string) => (date === '2026-09-04' ? FIXTURE : null)),
  listDailyKettlebellDates: vi.fn(() => ['2026-09-04']),
}))

vi.mock('@/lib/dailyDateKey', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  todayDateKey: () => '2026-09-04',
}))

describe('Home', () => {
  it("shows today's kettlebell complex and links to its dated page", () => {
    render(<Home />)

    expect(screen.getByRole('heading', { name: FIXTURE.complex.name })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Open & share/ })).toHaveAttribute(
      'href',
      '/kettlebell-wod/2026-09-04'
    )
  })

  it('links to the daily HYROX WOD beneath the kettlebell card', () => {
    render(<Home />)

    expect(screen.getByRole('link', { name: /Today's HYROX WOD/ })).toHaveAttribute(
      'href',
      '/hyrox-wod'
    )
  })

  it('shows the placeholder when no snapshot is available yet', () => {
    vi.mocked(listDailyKettlebellDates).mockReturnValue([])
    vi.mocked(getDailyKettlebellSnapshot).mockReturnValue(null)
    render(<Home />)

    expect(screen.getByText('Same complex for everyone today')).toBeInTheDocument()
    vi.mocked(listDailyKettlebellDates).mockReturnValue(['2026-09-04'])
    vi.mocked(getDailyKettlebellSnapshot).mockImplementation((date) =>
      date === '2026-09-04' ? FIXTURE : null
    )
  })
})
