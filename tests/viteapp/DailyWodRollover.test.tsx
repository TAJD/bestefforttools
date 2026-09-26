import { describe, it, expect, vi, afterEach } from 'vitest'
import { act, type ReactElement } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import { Home } from '@/viteapp/pages/Home'
import { HyroxWod } from '@/viteapp/pages/HyroxWod'
import { HyroxWorkoutGenerator } from '@/viteapp/pages/HyroxWorkoutGenerator'
import { DailyWod } from '@/viteapp/pages/DailyWod'
import { getDailyHyroxWod } from '@/lib/dailyHyroxWod'
import { WodOutput } from '@/components/hyrox/WodOutput'

const BUILD_DAY = '2026-09-26'
const PREV_DAY = '2026-09-25'
const CLIENT_DAY = '2026-09-27'

vi.mock('@/lib/dailyWodArchive.generated', async () => {
  const { getDailyHyroxWod: gen } = await import('@/lib/dailyHyroxWod')
  const snap = (d: string) => ({
    ...gen(d),
    generatedAt: `${d}T00:05:00Z`,
    generatorVersion: 'test',
  })
  return {
    DAILY_WOD_SNAPSHOTS: { '2026-09-25': snap('2026-09-25'), '2026-09-26': snap('2026-09-26') },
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

async function prerenderThenHydrateOnNextDay(el: ReactElement) {
  clock.now = `${BUILD_DAY}T12:00:00Z`
  const html = renderToString(el)

  clock.now = `${CLIENT_DAY}T01:00:00Z`
  const container = document.createElement('div')
  container.innerHTML = html
  document.body.appendChild(container)
  const errors: unknown[] = []
  await act(async () => {
    hydrateRoot(container, el, {
      onRecoverableError: (e) => errors.push(e),
    })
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
    document.body.innerHTML = ''
    clock.now = `${BUILD_DAY}T12:00:00Z`
  })

  for (const [name, el] of [
    ['Home', <Home key="h" />],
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

  it('Home, the generator and /hyrox-wod show the same WOD after hydration', async () => {
    const expectedSeed = getDailyHyroxWod(CLIENT_DAY).seed
    const home = await prerenderThenHydrateOnNextDay(<Home />)
    const gen = await prerenderThenHydrateOnNextDay(<HyroxWorkoutGenerator />)
    const wod = await prerenderThenHydrateOnNextDay(<HyroxWod />)
    expect(shownSeed(home.container)).toBe(expectedSeed)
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
