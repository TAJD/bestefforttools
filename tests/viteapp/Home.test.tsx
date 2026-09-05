import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Home } from '@/viteapp/pages/Home'
import { listDailyWodDates } from '@/lib/dailyWodArchive'

vi.mock('@/lib/dailyHyroxWod', () => ({
  todayDateKey: () => '2026-09-05',
}))

vi.mock('@/lib/dailyWodArchive', () => ({
  getDailyWodByDate: (date: string) =>
    date === '2026-09-05' ? { dateKey: '2026-09-05', seed: 42 } : undefined,
  listDailyWodDates: vi.fn(() => ['2026-09-05', '2026-09-04']),
}))

describe('Home', () => {
  it("links to today's HYROX WOD once the date resolves", () => {
    render(<Home />)

    expect(screen.getByRole('link', { name: "Today's HYROX WOD" })).toHaveAttribute(
      'href',
      '/hyrox-wod/2026-09-05'
    )
  })

  it('links to the latest committed date, not a not-yet-prerendered today', () => {
    vi.mocked(listDailyWodDates).mockReturnValueOnce(['2026-09-04'])
    render(<Home />)

    expect(screen.getByRole('link', { name: "Today's HYROX WOD" })).toHaveAttribute(
      'href',
      '/hyrox-wod/2026-09-04'
    )
  })
})
