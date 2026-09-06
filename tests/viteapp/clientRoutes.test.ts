import { describe, it, expect } from 'vitest'
import { clientRoutes, matchRoute, normalizePath } from '@/viteapp/clientRoutes'
import { getAllRoutes, routePatterns } from '@/viteapp/routes'

describe('clientRoutes', () => {
  it('covers exactly the patterns the build-time table prerenders', () => {
    expect([...clientRoutes.map((r) => r.pattern)].sort()).toEqual([...routePatterns].sort())
  })

  it('resolves every prerendered path to a route', () => {
    for (const route of getAllRoutes()) {
      expect(matchRoute(route.path), route.path).toBeDefined()
    }
  })

  it('reproduces the params the prerenderer used for each path', () => {
    for (const route of getAllRoutes()) {
      expect(matchRoute(route.path)?.params, route.path).toEqual(route.params)
    }
  })

  it('prefers a literal segment over a param segment', () => {
    expect(matchRoute('/blog/category/hyrox')?.key).toBe('BlogCategory')
    expect(matchRoute('/blog/tag/hyrox')?.key).toBe('BlogTag')
    expect(matchRoute('/blog/some-post-slug')?.key).toBe('BlogPost')
    expect(matchRoute('/blog')?.key).toBe('Blog')
  })

  it('treats a trailing slash as the same route', () => {
    expect(matchRoute('/about/')?.key).toBe('About')
    expect(normalizePath('/about/')).toBe('/about')
    expect(normalizePath('/')).toBe('/')
  })

  it('returns undefined for an unknown path', () => {
    expect(matchRoute('/nope')).toBeUndefined()
    expect(matchRoute('/blog/category/hyrox/extra')).toBeUndefined()
  })
})
