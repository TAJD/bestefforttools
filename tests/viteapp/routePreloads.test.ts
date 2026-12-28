import { describe, expect, it } from 'vitest'
import { routePreloads } from '@/scripts/routePreloads.mjs'
import { pageDailyData, pageSources } from '@/viteapp/clientRoutes'

const day = (folder: string, date: string) => `content/${folder}/${date}.json`

const manifest = {
  'page.tsx': { file: 'page.js', imports: ['_shared.js'] },
  '_shared.js': { file: 'shared.js' },
  '_helper.js': { file: 'helper.js' },
  'lib/dailyWodStore.ts': { file: 'wodFacade.js', imports: ['_wodStore.js'] },
  '_wodStore.js': {
    file: 'wodStore.js',
    imports: ['_helper.js'],
    dynamicImports: [day('daily-wods', '2026-01-02'), day('daily-wods', '2026-01-01')],
  },
  [day('daily-wods', '2026-01-01')]: { file: 'wod-01.js' },
  [day('daily-wods', '2026-01-02')]: { file: 'wod-02.js' },
}

const preloads = (extra: object = {}) =>
  routePreloads({ manifest, source: 'page.tsx', alreadyInTemplate: new Set(), ...extra })

describe('routePreloads', () => {
  it('preloads only the page for a route without daily data', () => {
    expect(preloads()).toEqual(['page.js', 'shared.js'])
  })

  it('adds the store and only the latest day', () => {
    expect(preloads({ dailyData: ['daily-wods'] })).toEqual([
      'page.js',
      'shared.js',
      'wodFacade.js',
      'wodStore.js',
      'helper.js',
      'wod-02.js',
    ])
  })

  it('adds only the dated day for a dated route', () => {
    const files = preloads({ dailyData: ['daily-wods'], date: '2026-01-01' })
    expect(files).toContain('wod-01.js')
    expect(files).not.toContain('wod-02.js')
  })

  it('leaves out chunks the template already preloads', () => {
    expect(preloads({ alreadyInTemplate: new Set(['/shared.js']) })).toEqual(['page.js'])
  })

  it.each([
    { source: 'missing.tsx' },
    { dailyData: ['daily-wods'], date: '2025-01-01' },
    { dailyData: ['daily-kettlebell-wods'] },
  ])('fails the build for a missing chunk: %o', (extra) => {
    expect(() => preloads(extra)).toThrow(/prerender/)
  })

  it('lists daily data only for known pages', () => {
    for (const key of Object.keys(pageDailyData)) expect(pageSources).toHaveProperty(key)
  })
})
