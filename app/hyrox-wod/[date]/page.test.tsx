import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'

import DatedHyroxWodPage, { generateMetadata, generateStaticParams } from './page'
import { listDailyWodDates } from '@/lib/dailyWodArchive'

const KNOWN_DATE = '2026-09-01'

describe('generateStaticParams', () => {
  it('returns one param per committed snapshot date', () => {
    const params = generateStaticParams()
    expect(params).toEqual(listDailyWodDates().map((date) => ({ date })))
    expect(params.some((p) => p.date === KNOWN_DATE)).toBe(true)
  })
})

describe('generateMetadata', () => {
  it('returns metadata with the date and format in the title for a known date', async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ date: KNOWN_DATE }) })
    expect(metadata.title).toContain('1 Sep')
    expect(metadata.alternates?.canonical).toContain(`/hyrox-wod/${KNOWN_DATE}`)
  })

  it('returns empty metadata for a malformed date', async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ date: '2026-13-40' }) })
    expect(metadata).toEqual({})
  })

  it('returns empty metadata for a well-formed but unknown past date', async () => {
    const metadata = await generateMetadata({ params: Promise.resolve({ date: '2020-01-02' }) })
    expect(metadata).toEqual({})
  })
})

describe('DatedHyroxWodPage', () => {
  it('renders the WOD, split targets, scaling notes, and FAQs for a known date', async () => {
    const jsx = await DatedHyroxWodPage({ params: Promise.resolve({ date: KNOWN_DATE }) })
    render(jsx)

    expect(
      screen.getByRole('heading', { level: 1, name: /HYROX WOD for 1 September 2026/ })
    ).toBeInTheDocument()
    expect(screen.getByText('Split targets · est. 24 min')).toBeInTheDocument()
    expect(screen.getAllByText('Burpee Broad Jumps').length).toBeGreaterThan(0)
    expect(screen.getByRole('heading', { level: 2, name: 'Scaling notes' })).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { level: 2, name: 'Frequently Asked Questions' })
    ).toBeInTheDocument()
  })

  it('rejects a malformed date with notFound instead of touching the filesystem with it', async () => {
    await expect(
      DatedHyroxWodPage({ params: Promise.resolve({ date: '2026-13-40' }) })
    ).rejects.toThrow()
  })

  it('rejects a well-formed but unknown past date with notFound', async () => {
    await expect(
      DatedHyroxWodPage({ params: Promise.resolve({ date: '2020-01-02' }) })
    ).rejects.toThrow()
  })
})
