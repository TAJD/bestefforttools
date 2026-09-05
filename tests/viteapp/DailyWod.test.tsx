import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DailyWod } from '@/viteapp/pages/DailyWod'
import { getDailyHyroxWod } from '@/lib/dailyHyroxWod'

const FIXTURE = getDailyHyroxWod('2026-09-04')

vi.mock('@/lib/dailyWodArchive', () => ({
  getDailyWodByDate: (date: string) =>
    date === '2026-09-04' ? { ...FIXTURE, generatedAt: '2026-09-04T00:05:00Z' } : undefined,
  listDailyWodDates: () => ['2026-09-04'],
}))

describe('DailyWod', () => {
  it('renders the full workout output, split targets, and FAQ for a known date', () => {
    render(<DailyWod params={{ date: '2026-09-04' }} />)

    expect(screen.getByRole('heading', { name: /HYROX WOD for/ })).toBeInTheDocument()
    expect(screen.getByText(/Split targets/)).toBeInTheDocument()
    expect(screen.getByText('Scaling notes')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
  })

  it('emits Article, Breadcrumb, and FAQ JSON-LD', () => {
    const { container } = render(<DailyWod params={{ date: '2026-09-04' }} />)
    const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')].map(
      (el) => JSON.parse(el.innerHTML)['@type']
    )

    expect(scripts).toContain('Article')
    expect(scripts).toContain('BreadcrumbList')
    expect(scripts).toContain('FAQPage')
  })

  it('renders a not-found state for an unknown date', () => {
    render(<DailyWod params={{ date: '1999-01-01' }} />)

    expect(screen.getByText('Not found')).toBeInTheDocument()
  })
})
