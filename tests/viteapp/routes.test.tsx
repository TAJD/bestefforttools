import { describe, it, expect } from 'vitest'
import { getAllRoutes } from '@/viteapp/routes'
import { listDailyWodDates } from '@/lib/dailyWodArchive'

describe('getAllRoutes hyrox-wod fanout', () => {
  it('prerenders exactly the dates committed to the daily-WOD archive', () => {
    const archiveDates = listDailyWodDates()
    const routeDates = getAllRoutes()
      .map((route) => route.path.match(/^\/hyrox-wod\/(\d{4}-\d{2}-\d{2})$/)?.[1])
      .filter((date): date is string => date !== undefined)

    expect(routeDates.sort()).toEqual([...archiveDates].sort())
  })

  it('gives every hyrox-wod route non-empty head tags', () => {
    for (const route of getAllRoutes()) {
      if (route.path.startsWith('/hyrox-wod/')) {
        expect(route.head.length).toBeGreaterThan(0)
      }
    }
  })
})
