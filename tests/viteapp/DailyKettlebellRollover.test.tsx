import { describe, it, expect, vi, afterEach } from 'vitest'
import { act } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import { Home } from '@/viteapp/pages/Home'
import { getDailyKettlebellComplex } from '@/lib/dailyKettlebellComplex'

const BUILD_DAY = '2026-09-26'
const CLIENT_DAY = '2026-09-27'

vi.mock('@/lib/dailyKettlebellStore', async () => {
  const { getDailyKettlebellComplex: gen } = await import('@/lib/dailyKettlebellComplex')
  const built = {
    '2026-09-26': {
      ...gen('2026-09-26'),
      generatedAt: '2026-09-26T00:05:00Z',
      generatorVersion: 'test',
    },
  }
  return {
    listDailyKettlebellDates: () => ['2026-09-26'],
    preloadDailyKettlebell: async () => {},
    preloadLatestDailyKettlebell: async () => {},
    getDailyKettlebellSnapshot: (d: string) => built[d as keyof typeof built] ?? null,
  }
})

const clock = { now: `${BUILD_DAY}T12:00:00Z` }
vi.mock('@/lib/dailyDateKey', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@/lib/dailyDateKey')>()
  return { ...orig, todayDateKey: (now?: Date) => orig.todayDateKey(now ?? new Date(clock.now)) }
})

async function prerenderThenHydrateOnNextDay() {
  clock.now = `${BUILD_DAY}T12:00:00Z`
  const html = renderToString(<Home />)

  clock.now = `${CLIENT_DAY}T01:00:00Z`
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  const errors: unknown[] = []
  await act(async () => {
    hydrateRoot(container, <Home />, { onRecoverableError: (e) => errors.push(e) })
  })
  return { html, container, errors }
}

describe('daily kettlebell day rollover', () => {
  afterEach(() => {
    document.body.innerHTML = ''
    clock.now = `${BUILD_DAY}T12:00:00Z`
  })

  it('prerender and first client render agree across midnight', async () => {
    const { errors } = await prerenderThenHydrateOnNextDay()
    expect(errors).toEqual([])
  })

  it("swaps to the new day's complex after hydration without a snapshot", async () => {
    const { container } = await prerenderThenHydrateOnNextDay()
    await act(async () => {
      await new Promise((resolve) => setTimeout(resolve, 50))
    })
    expect(container.textContent).toContain(`Seed ${getDailyKettlebellComplex(CLIENT_DAY).seed}`)
  })

  it("never links to a dated page that wasn't built", async () => {
    const { container } = await prerenderThenHydrateOnNextDay()
    const hrefs = [...container.querySelectorAll('a[href^="/kettlebell-wod/"]')].map((a) =>
      a.getAttribute('href')
    )
    hrefs.forEach((href) => expect(href).toBe(`/kettlebell-wod/${BUILD_DAY}`))
  })
})
