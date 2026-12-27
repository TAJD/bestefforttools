import { describe, it, expect, vi } from 'vitest'
import worker from '@/worker/notFound.js'

describe('missing asset worker', () => {
  it('serves the 404 page as an uncacheable 404', async () => {
    const assets = vi.fn().mockResolvedValue(
      new Response('not found page', {
        headers: {
          'Cache-Control': 'public, max-age=31536000, immutable',
          'X-Frame-Options': 'SAMEORIGIN',
        },
      })
    )

    const res = await worker.fetch(new Request('https://example.test/assets/gone.js'), {
      ASSETS: { fetch: assets },
    })

    expect(String(assets.mock.calls[0][0])).toBe('https://example.test/404')
    expect(res.status).toBe(404)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
    expect(res.headers.get('X-Frame-Options')).toBe('SAMEORIGIN')
    expect(await res.text()).toBe('not found page')
  })
})
