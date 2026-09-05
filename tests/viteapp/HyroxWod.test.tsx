import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HyroxWod } from '@/viteapp/pages/HyroxWod'
import { getDailyHyroxWod } from '@/lib/dailyHyroxWod'

const FIXTURE = getDailyHyroxWod('2026-09-04')

vi.mock('@/lib/dailyWodArchive', () => ({
  getDailyWodByDate: (date: string) =>
    date === '2026-09-04' ? { ...FIXTURE, generatedAt: '2026-09-04T00:05:00Z' } : undefined,
  listDailyWodDates: () => ['2026-09-04'],
}))

vi.mock('@/lib/dailyHyroxWod', async (importOriginal) => ({
  ...(await importOriginal<object>()),
  todayDateKey: () => '2026-09-04',
}))

describe('HyroxWod', () => {
  it('renders breadcrumbs, the workout output, and links to the generator and pacing calculator', () => {
    render(<HyroxWod />)

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'HYROX Workout Generator' })).toHaveAttribute(
      'href',
      '/hyrox-workout-generator'
    )
    expect(screen.getByRole('link', { name: /HYROX Pacing Calculator/ })).toHaveAttribute(
      'href',
      '/hyrox-pacing-calculator'
    )
  })

  it('emits SoftwareApplication, Breadcrumb, and FAQ JSON-LD', () => {
    const { container } = render(<HyroxWod />)
    const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')].map(
      (el) => JSON.parse(el.innerHTML)['@type']
    )

    expect(scripts).toContain('SoftwareApplication')
    expect(scripts).toContain('BreadcrumbList')
    expect(scripts).toContain('FAQPage')
  })
})
