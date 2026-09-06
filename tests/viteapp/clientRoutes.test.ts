import { describe, it, expect } from 'vitest'
import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import {
  clientRoutes,
  loaders,
  matchRoute,
  normalizePath,
  pageSources,
} from '@/viteapp/clientRoutes'
import { getAllRoutes, routeDefs } from '@/viteapp/routes'

describe('clientRoutes', () => {
  it('covers exactly the patterns the build-time table prerenders', () => {
    expect([...clientRoutes.map((r) => r.pattern)].sort()).toEqual(
      [...routeDefs.map((def) => def.pattern)].sort()
    )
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

  it('matches param patterns that were never prerendered, which is why the 404 shell is marked', () => {
    const prerendered = new Set(getAllRoutes().map((r) => r.path))
    for (const path of [
      '/blog/typo',
      '/blog/tag/nope',
      '/blog/category/nope',
      '/hyrox-wod/2020-01-01',
    ]) {
      expect(prerendered.has(path), path).toBe(false)
      expect(matchRoute(path), path).toBeDefined()
    }
  })

  it('declares a real source file for every loader', () => {
    expect(Object.keys(pageSources).sort()).toEqual(Object.keys(loaders).sort())
    for (const [key, src] of Object.entries(pageSources)) {
      expect(existsSync(resolve(import.meta.dirname, '../..', src)), `${key} -> ${src}`).toBe(true)
    }
  })

  it('maps each pattern to the same page on both sides of the split', () => {
    const build = new Map(routeDefs.map((def) => [def.pattern, def.load]))
    for (const { pattern, key } of clientRoutes) {
      expect(build.get(pattern), pattern).toBe(loaders[key])
    }
  })
})
