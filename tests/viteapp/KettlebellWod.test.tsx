import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { KettlebellWod } from '@/viteapp/pages/KettlebellWod'
import { getDailyKettlebellComplex } from '@/lib/dailyKettlebellComplex'

const FIXTURE = getDailyKettlebellComplex('2026-09-04')

vi.mock('@/lib/dailyKettlebellStore', () => ({
  getDailyKettlebellSnapshot: (date: string) =>
    date === '2026-09-04' ? { ...FIXTURE, generatedAt: '2026-09-04T00:05:00Z' } : null,
  listDailyKettlebellDates: () => ['2026-09-04'],
}))

vi.mock('@/lib/dailyDateKey', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  todayDateKey: () => '2026-09-04',
}))

describe('KettlebellWod', () => {
  it("renders today's complex with its sequence and links to the generator", () => {
    render(<KettlebellWod />)

    expect(screen.getByRole('heading', { name: FIXTURE.complex.name })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'The sequence' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open & share' })).toHaveAttribute(
      'href',
      '/kettlebell-wod/2026-09-04'
    )
    expect(screen.getByRole('link', { name: 'Build a custom complex →' })).toHaveAttribute(
      'href',
      '/kettlebell-complex-generator'
    )
  })

  it('emits SoftwareApplication, Breadcrumb and FAQ JSON-LD', () => {
    const { container } = render(<KettlebellWod />)
    const types = [...container.querySelectorAll('script[type="application/ld+json"]')].map(
      (el) => JSON.parse(el.innerHTML)['@type']
    )

    expect(types).toContain('SoftwareApplication')
    expect(types).toContain('BreadcrumbList')
    expect(types).toContain('FAQPage')
  })
})
