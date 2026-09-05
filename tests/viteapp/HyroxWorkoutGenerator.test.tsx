import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { HyroxWorkoutGenerator } from '@/viteapp/pages/HyroxWorkoutGenerator'
import { getDailyHyroxWod } from '@/lib/dailyHyroxWod'

const FIXTURE = getDailyHyroxWod('2026-09-04')

vi.mock('@/lib/dailyWodArchive', () => ({
  getDailyWodByDate: (date: string) =>
    date === '2026-09-04' ? { ...FIXTURE, generatedAt: '2026-09-04T00:05:00Z' } : undefined,
  listDailyWodDates: () => ['2026-09-04'],
}))

describe('HyroxWorkoutGenerator', () => {
  it('renders breadcrumbs, the quick-start guide, and the daily WOD widget alongside the three modes', () => {
    render(<HyroxWorkoutGenerator />)

    expect(screen.getByRole('navigation', { name: 'Breadcrumb' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'How This Works' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Transition Workouts' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Generic Workouts' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'WOD Mode' })).toBeInTheDocument()
  })

  it('emits SoftwareApplication, HowTo, BreadcrumbList, and FAQ JSON-LD', () => {
    const { container } = render(<HyroxWorkoutGenerator />)
    const scripts = [...container.querySelectorAll('script[type="application/ld+json"]')].map(
      (el) => JSON.parse(el.innerHTML)['@type']
    )

    expect(scripts).toContain('SoftwareApplication')
    expect(scripts).toContain('HowTo')
    expect(scripts).toContain('BreadcrumbList')
    expect(scripts).toContain('FAQPage')
  })
})
