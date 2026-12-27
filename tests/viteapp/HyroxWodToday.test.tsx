import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { getTotalSessions, loadHistory, logActivity, resultKey } from '@/lib/workoutHistory'
import { dailyKettlebellActivity } from '@/lib/dailyActivity'
import { HyroxWod } from '@/viteapp/pages/HyroxWod'
import { DailyWod } from '@/viteapp/pages/DailyWod'

const TODAY = '2026-09-04'

vi.mock('@/lib/dailyWodStore', async () => {
  const { getDailyHyroxWod } = await import('@/lib/dailyHyroxWod')
  return {
    getDailyWodByDate: (date: string) => ({
      ...getDailyHyroxWod(date),
      generatedAt: `${date}T00:05:00Z`,
    }),
    listDailyWodDates: () => ['2026-09-04'],
  }
})

vi.mock('@/lib/dailyKettlebellStore', async () => {
  const { getDailyKettlebellComplex } = await import('@/lib/dailyKettlebellComplex')
  return {
    getDailyKettlebellSnapshot: (date: string) =>
      date === '2026-09-04' ? getDailyKettlebellComplex(date) : null,
    listDailyKettlebellDates: () => ['2026-09-04'],
  }
})

vi.mock('@/components/ActiveWorkoutRunner', () => ({
  default: ({ onComplete }: { onComplete: (seconds: number) => void }) => (
    <button type="button" onClick={() => onComplete(600)}>
      Finish timer
    </button>
  ),
}))

const alsoToday = () => screen.getByRole('region', { name: 'Also today' })
const row = (name: RegExp) => within(alsoToday()).getByRole('link', { name })
const streak = () => screen.queryByText(/-day streak/)

async function finishTimer() {
  fireEvent.click(screen.getByRole('button', { name: 'Start workout' }))
  fireEvent.click(await screen.findByRole('button', { name: 'Finish timer' }))
}

describe('IV-457: today on /hyrox-wod', () => {
  const store: Record<string, string> = {}
  const original = Object.getOwnPropertyDescriptor(window, 'localStorage')

  beforeAll(() => {
    Object.defineProperty(window, 'localStorage', {
      configurable: true,
      value: {
        getItem: (k: string) => (k in store ? store[k] : null),
        setItem: (k: string, v: string) => {
          store[k] = v
        },
        removeItem: (k: string) => {
          delete store[k]
        },
      },
    })
  })
  afterAll(() => {
    if (original) Object.defineProperty(window, 'localStorage', original)
  })
  beforeEach(() => {
    for (const k of Object.keys(store)) delete store[k]
    vi.useFakeTimers({ toFake: ['Date'] })
    vi.setSystemTime(new Date(`${TODAY}T12:00:00Z`))
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('finishing the timer then pressing Mark as done gives one session', async () => {
    render(<HyroxWod />)
    await finishTimer()

    expect(getTotalSessions()).toBe(1)
    expect(loadHistory()[0].activity?.key).toBe(`hyrox-wod:${TODAY}`)
    expect(loadHistory()[0].targetTime).toBe(10)
    expect(screen.getByText('Workout complete')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Done' }))
    expect(getTotalSessions()).toBe(1)
  })

  it('Mark as done then finishing the timer gives one session', async () => {
    render(<HyroxWod />)
    fireEvent.click(screen.getByRole('button', { name: 'Mark as done' }))
    await finishTimer()

    expect(getTotalSessions()).toBe(1)
    expect(loadHistory()).toHaveLength(1)
  })

  it('shows no streak to a first-time visitor and shows it once they finish', async () => {
    render(<HyroxWod />)
    expect(streak()).not.toBeInTheDocument()

    await finishTimer()
    expect(streak()).toHaveTextContent('1-day streak')
  })

  it('ticks kettlebell and core when logged today, and clears them the next day', async () => {
    render(<HyroxWod />)
    expect(row(/kettlebell/i)).toHaveAttribute('href', '/kettlebell-wod')
    expect(row(/core/i)).toHaveAttribute('href', '/core-activation')
    expect(within(alsoToday()).queryByText('Done')).not.toBeInTheDocument()

    logActivity(dailyKettlebellActivity(TODAY, true, 'Complex'), 5)
    await waitFor(() => expect(row(/kettlebell/i)).toHaveTextContent('Done'))
    expect(row(/core/i)).not.toHaveTextContent('Done')

    logActivity(
      {
        tool: 'core-activation',
        title: 'Core exercise set',
        summary: 'a, b, c',
        href: '/core-activation',
        key: resultKey('core-activation', 'a|b|c'),
      },
      5
    )
    await waitFor(() => expect(row(/core/i)).toHaveTextContent('Done'))

    vi.setSystemTime(new Date('2026-09-05T12:00:00Z'))
    fireEvent(document, new Event('visibilitychange'))
    await waitFor(() => expect(within(alsoToday()).queryByText('Done')).not.toBeInTheDocument())
  })

  it('a dated page has Start workout but no streak or Also today', async () => {
    render(<DailyWod params={{ date: TODAY }} />)
    await finishTimer()

    expect(getTotalSessions()).toBe(1)
    expect(streak()).not.toBeInTheDocument()
    expect(screen.queryByRole('region', { name: 'Also today' })).not.toBeInTheDocument()
  })
})
