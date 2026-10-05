import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DailyKettlebellWod } from '@/viteapp/pages/DailyKettlebellWod'
import { getDailyKettlebellComplex } from '@/lib/dailyKettlebellComplex'

const FIXTURE = getDailyKettlebellComplex('2026-09-04')

vi.mock('@/lib/dailyKettlebellSnapshots', () => ({
  getDailyKettlebellSnapshot: (date: string) =>
    date === '2026-09-04' ? { ...FIXTURE, generatedAt: '2026-09-04T00:05:00Z' } : null,
  listDailyKettlebellDates: () => ['2026-09-04'],
}))

describe('DailyKettlebellWod', () => {
  it('renders the complex name, its sequence and a link into the generator', () => {
    render(<DailyKettlebellWod params={{ date: '2026-09-04' }} />)

    expect(screen.getByRole('heading', { name: /Kettlebell complex for/ })).toBeInTheDocument()
    expect(screen.getByRole('list', { name: 'The sequence' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open in the generator' })).toHaveAttribute(
      'href',
      expect.stringContaining(`seed=${FIXTURE.seed}`)
    )
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
  })

  it('emits Article and Breadcrumb JSON-LD', () => {
    const { container } = render(<DailyKettlebellWod params={{ date: '2026-09-04' }} />)
    const types = [...container.querySelectorAll('script[type="application/ld+json"]')].map(
      (el) => JSON.parse(el.innerHTML)['@type']
    )

    expect(types).toContain('Article')
    expect(types).toContain('BreadcrumbList')
  })

  it('renders a not-found state for an unknown date', () => {
    render(<DailyKettlebellWod params={{ date: '1999-01-01' }} />)

    expect(screen.getByText('Not found')).toBeInTheDocument()
  })
})
