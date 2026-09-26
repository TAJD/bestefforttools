import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Home } from '@/viteapp/pages/Home'
import { listDailyWodDates } from '@/lib/dailyWodArchive'
import { getDailyHyroxWod } from '@/lib/dailyHyroxWod'

const FIXTURE_WOD = getDailyHyroxWod('2026-09-04')

vi.mock('@/lib/dailyWodArchive', () => ({
  getDailyWodByDate: (date: string) => (date === '2026-09-04' ? FIXTURE_WOD : undefined),
  listDailyWodDates: vi.fn(() => ['2026-09-04']),
}))

vi.mock('@/lib/dailyHyroxWod', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  todayDateKey: () => '2026-09-04',
}))

describe('Home', () => {
  it('links to the latest committed WOD date, not a not-yet-prerendered today', () => {
    render(<Home />)

    expect(screen.getByRole('link', { name: /Open & share/ })).toHaveAttribute(
      'href',
      '/hyrox-wod/2026-09-04'
    )
  })

  it('falls back gracefully when no committed snapshot exists', () => {
    vi.mocked(listDailyWodDates).mockReturnValue(['2099-01-01'])
    render(<Home />)

    expect(screen.getByText('Same WOD for everyone today')).toBeInTheDocument()
    vi.mocked(listDailyWodDates).mockReturnValue(['2026-09-04'])
  })
})
