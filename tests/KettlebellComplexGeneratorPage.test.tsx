import { describe, it, expect, vi } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import { expectToolBeforeSeoCopy } from './domOrder'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(''),
}))

import KettlebellComplexPage from '@/app/kettlebell-complex-generator/page'

describe('KettlebellComplexPage', () => {
  it('renders the tool before the SEO copy block (IV-150)', () => {
    render(<KettlebellComplexPage />)
    expectToolBeforeSeoCopy()
  })

  it('renders Breadcrumbs matching every other tool page', () => {
    render(<KettlebellComplexPage />)
    const nav = screen.getByRole('navigation', { name: /breadcrumb/i })
    expect(nav).toBeInTheDocument()
    expect(within(nav).getByText('Kettlebell Complex Generator')).toBeInTheDocument()
  })

  it('emits breadcrumb JSON-LD structured data', () => {
    const { container } = render(<KettlebellComplexPage />)
    const scripts = Array.from(container.querySelectorAll('script[type="application/ld+json"]'))
    const breadcrumbScript = scripts.find((script) => {
      const data = JSON.parse(script.innerHTML)
      return data['@type'] === 'BreadcrumbList'
    })
    expect(breadcrumbScript).toBeDefined()
    const data = JSON.parse(breadcrumbScript!.innerHTML)
    expect(data.itemListElement).toEqual([
      expect.objectContaining({ position: 1, name: 'Home' }),
      expect.objectContaining({
        position: 2,
        name: 'Kettlebell Complex Generator',
        item: expect.stringMatching(/\/kettlebell-complex-generator$/),
      }),
    ])
  })
})
