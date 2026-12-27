import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, type ReactElement } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot, type Root } from 'react-dom/client'
import { HyroxWod } from '@/viteapp/pages/HyroxWod'
import { HyroxWorkoutGenerator } from '@/viteapp/pages/HyroxWorkoutGenerator'
import { DailyWod } from '@/viteapp/pages/DailyWod'
import { getDailyHyroxWod } from '@/lib/dailyHyroxWod'
import { WodOutput } from '@/components/hyrox/WodOutput'

const BUILD_DAY = '2026-09-26'
const PREV_DAY = '2026-09-25'
const CLIENT_DAY = '2026-09-27'

vi.mock('@/lib/dailyWodStore', async () => {
  const { getDailyHyroxWod: gen, todayDateKey } = await import('@/lib/dailyHyroxWod')
  const snap = (d: string, version: string) => ({
    ...gen(d),
    generatedAt: `${d}T00:05:00Z`,
    generatorVersion: version,
  })
  const built: Record<string, ReturnType<typeof snap>> = {
    '2026-09-25': snap('2026-09-25', 'test'),
    '2026-09-26': snap('2026-09-26', 'test'),
  }
  return {
    listDailyWodDates: () => ['2026-09-26', '2026-09-25'],
    preloadDailyWod: async () => {},
    preloadLatestDailyWod: async () => {},
    getDailyWodByDate: (d: string) =>
      built[d] ?? (d === todayDateKey() ? snap(d, 'computed') : null),
  }
})

const clock = { now: `${BUILD_DAY}T12:00:00Z` }
vi.mock('@/lib/dailyHyroxWod', async (importOriginal) => {
  const orig = await importOriginal<typeof import('@/lib/dailyHyroxWod')>()
  return {
    ...orig,
    todayDateKey: (now?: Date) => orig.todayDateKey(now ?? new Date(clock.now)),
  }
})

const roots: Root[] = []

async function prerenderThenHydrateOnNextDay(el: ReactElement) {
  clock.now = `${BUILD_DAY}T12:00:00Z`
  const html = renderToString(el)

  clock.now = `${CLIENT_DAY}T01:00:00Z`
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  const errors: unknown[] = []
  await act(async () => {
    roots.push(
      hydrateRoot(container, el, {
        onRecoverableError: (e) => errors.push(e),
      })
    )
  })
  return { html, container, errors }
}

function datedLinks(root: ParentNode): string[] {
  return [...root.querySelectorAll('a[href^="/hyrox-wod/"]')].map((a) => a.getAttribute('href')!)
}

function shownSeed(root: ParentNode): string | null {
  const m = root.textContent?.match(/Seed ([a-z0-9]{6})/)
  return m ? m[1] : null
}

describe('IV-333: daily WOD day rollover', () => {
  afterEach(() => {
    act(() => roots.splice(0).forEach((root) => root.unmount()))
    document.body.innerHTML = ''
    clock.now = `${BUILD_DAY}T12:00:00Z`
  })

  for (const [name, el] of [
    ['HyroxWod', <HyroxWod key="w" />],
    ['HyroxWorkoutGenerator', <HyroxWorkoutGenerator key="g" />],
  ] as const) {
    it(`${name}: prerender and first client render agree across midnight`, async () => {
      const { errors } = await prerenderThenHydrateOnNextDay(el)
      expect(errors).toEqual([])
    })

    it(`${name}: never links to a dated page that wasn't built`, async () => {
      const { html, container } = await prerenderThenHydrateOnNextDay(el)
      const built = [`/hyrox-wod/${BUILD_DAY}`, `/hyrox-wod/${PREV_DAY}`]
      const parsed = document.createElement('div')
      parsed.innerHTML = html
      for (const href of [...datedLinks(parsed), ...datedLinks(container)]) {
        expect(built).toContain(href)
      }
    })
  }

  it('The generator and /hyrox-wod show the same WOD after hydration', async () => {
    const expectedSeed = getDailyHyroxWod(CLIENT_DAY).seed
    const gen = await prerenderThenHydrateOnNextDay(<HyroxWorkoutGenerator />)
    const wod = await prerenderThenHydrateOnNextDay(<HyroxWod />)
    expect(shownSeed(gen.container)).toBe(expectedSeed)
    const probe = document.createElement('div')
    probe.innerHTML = renderToString(<WodOutput workout={getDailyHyroxWod(CLIENT_DAY).workout} />)
    expect(wod.container.textContent).toContain(probe.textContent)
  })

  it('the build-day dated page has no "next" link to an unbuilt day', async () => {
    const { container } = await prerenderThenHydrateOnNextDay(
      <DailyWod params={{ date: BUILD_DAY }} />
    )
    expect(datedLinks(container)).not.toContain(`/hyrox-wod/${CLIENT_DAY}`)
  })
})
