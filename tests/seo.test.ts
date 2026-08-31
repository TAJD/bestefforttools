import { describe, it, expect } from 'vitest'
import { getSEOTags } from '@/lib/seo'
import config from '@/config'

describe('getSEOTags', () => {
  it('uses page-specific title and description in openGraph and twitter', () => {
    const tags = getSEOTags({
      title: 'Page Title',
      description: 'Page description',
      canonicalUrlRelative: '/some-page',
    })

    expect(tags.openGraph.title).toBe('Page Title')
    expect(tags.openGraph.description).toBe('Page description')
    expect(tags.twitter.title).toBe('Page Title')
    expect(tags.twitter.description).toBe('Page description')
  })

  it('derives openGraph.url from canonicalUrlRelative instead of the site root', () => {
    const tags = getSEOTags({ canonicalUrlRelative: '/hyrox-pacing-calculator' })

    expect(tags.openGraph.url).toBe(`${config.appUrl}/hyrox-pacing-calculator`)
  })

  it('falls back to site defaults when no page-specific fields are given', () => {
    const tags = getSEOTags()

    expect(tags.openGraph.title).toBe(config.appTitle)
    expect(tags.openGraph.description).toBe(config.appDescription)
    expect(tags.openGraph.url).toBe(config.appUrl)
  })

  it('sets siteName to the site name, not the page title', () => {
    const tags = getSEOTags({ title: 'Page Title' })

    expect(tags.openGraph.siteName).toBe(config.siteName)
  })

  it('does not emit a keywords meta tag', () => {
    const tags = getSEOTags({ title: 'Page Title' })

    expect(tags).not.toHaveProperty('keywords')
  })
})
