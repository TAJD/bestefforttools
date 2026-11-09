import { describe, expect, it } from 'vitest'
import { renderHeadTags } from '@/viteapp/seoHead'
import config from '@/config'

describe('renderHeadTags', () => {
  it('falls back to the site-wide share image when a page has none', () => {
    const head = renderHeadTags({ title: 'Page', twitter: { card: 'summary_large_image' } })
    expect(head).toContain(
      `<meta property="og:image" content="${config.appUrl}/opengraph-image.png" />`
    )
    expect(head).toContain('<meta name="twitter:image"')
  })

  it('uses a page image when one is given', () => {
    const head = renderHeadTags({ title: 'Page' }, 'https://example.com/card.png')
    expect(head).toContain('content="https://example.com/card.png"')
    expect(head).not.toContain('/opengraph-image.png')
  })
})
