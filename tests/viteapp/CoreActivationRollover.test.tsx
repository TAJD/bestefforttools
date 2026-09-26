import { describe, it, expect, vi, afterEach, beforeEach } from 'vitest'
import { act } from 'react'
import { renderToString } from 'react-dom/server'
import { hydrateRoot } from 'react-dom/client'
import { CoreActivationPage } from '@/viteapp/pages/CoreActivation'
import { generateDailyCoreActivation } from '@/lib/coreActivationGenerator'

const BUILD_DAY = '2026-09-26'
const CLIENT_DAY = '2026-09-28'

function names(date: string): string[] {
  return generateDailyCoreActivation('exercise', date).map((e) => e.name)
}

function shownNames(root: ParentNode): string[] {
  return [...root.querySelectorAll('h3')].map((h) => h.textContent ?? '')
}

describe('IV-340: core activation daily set', () => {
  const originalTz = process.env.TZ

  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date'] })
  })

  afterEach(() => {
    vi.useRealTimers()
    process.env.TZ = originalTz
    document.body.innerHTML = ''
  })

  it('build day and client day produce different sets (test precondition)', () => {
    expect(names(BUILD_DAY)).not.toEqual(names(CLIENT_DAY))
  })

  it('hydrates without mismatch when the client day differs from the build day', async () => {
    process.env.TZ = 'UTC'
    vi.setSystemTime(new Date(`${BUILD_DAY}T12:00:00Z`))
    const html = renderToString(<CoreActivationPage />)
    expect(html).toContain('data-testid="core-activation-placeholder"')

    vi.setSystemTime(new Date(`${CLIENT_DAY}T09:00:00Z`))
    const container = document.createElement('div')
    container.innerHTML = html
    document.body.appendChild(container)
    const errors: unknown[] = []
    await act(async () => {
      hydrateRoot(container, <CoreActivationPage />, {
        onRecoverableError: (e) => errors.push(e),
      })
    })

    expect(errors).toEqual([])
    expect(shownNames(container)).toEqual(names(CLIENT_DAY))
  })

  it('keys the daily set on the local date, not the UTC date', () => {
    process.env.TZ = 'Europe/London'
    vi.setSystemTime(new Date('2026-07-01T23:30:00Z'))
    expect(names('2026-07-01')).not.toEqual(names('2026-07-02'))
    expect(generateDailyCoreActivation('exercise').map((e) => e.name)).toEqual(names('2026-07-02'))
  })
})
