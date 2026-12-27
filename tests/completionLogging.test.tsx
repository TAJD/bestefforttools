import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen, within } from '@testing-library/react'
import CoreActivation from '@/components/CoreActivation'
import DeckOfCardsWorkoutGenerator from '@/components/DeckOfCardsWorkoutGenerator'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { KettlebellComplexGenerator } from '@/components/KettlebellComplexGenerator'
import { getTotalSessions, loadHistory, logActivity } from '@/lib/workoutHistory'
import { dailyHyroxActivity } from '@/lib/dailyActivity'
import { getDailyHyroxWod } from '@/lib/dailyHyroxWod'
import { todayDateKey } from '@/lib/dailyDateKey'
import { ContinueLastSession } from '@/viteapp/components/ContinueLastSession'
import { DailyHyroxWod } from '@/viteapp/components/DailyHyroxWod'
import { DailyWod } from '@/viteapp/pages/DailyWod'
import { History } from '@/viteapp/pages/History'

vi.mock('@/lib/dailyWodStore', async () => {
  const { getDailyHyroxWod } = await import('@/lib/dailyHyroxWod')
  const { todayDateKey } = await import('@/lib/dailyDateKey')
  return {
    getDailyWodByDate: (date: string) => ({
      ...getDailyHyroxWod(date),
      generatedAt: `${date}T00:05:00Z`,
    }),
    listDailyWodDates: () => [todayDateKey()],
  }
})

vi.mock('@/components/ActiveWorkoutRunner', () => ({
  default: ({ onComplete }: { onComplete: (seconds: number) => void }) => (
    <button type="button" onClick={() => onComplete(600)}>
      Finish timer
    </button>
  ),
}))

const markDone = () => screen.getByRole('button', { name: 'Mark as done' })
const done = () => screen.getByRole('button', { name: 'Done' })
const tools = () => loadHistory().map((e) => e.activity?.tool)

describe('IV-108: completing a workout in each tool', () => {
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
  })

  it('Deck of Cards logs the cards done on the finish screen, not before', () => {
    render(<DeckOfCardsWorkoutGenerator />)
    fireEvent.click(screen.getByRole('button', { name: /start workout/i }))
    fireEvent.click(screen.getByRole('button', { name: /next card/i }))
    expect(loadHistory()).toHaveLength(0)

    fireEvent.click(screen.getByRole('button', { name: 'End' }))
    fireEvent.click(screen.getByRole('button', { name: 'Yes, end' }))

    expect(tools()).toEqual(['deck-of-cards'])
    expect(loadHistory()[0].activity?.summary).toContain('2 of 52 cards')
    expect(getTotalSessions()).toBe(1)
  })

  it('kettlebell complex logs once per result and again for a new one', () => {
    render(<KettlebellComplexGenerator initialSeed="abc123" />)
    fireEvent.click(screen.getByRole('button', { name: /generate complex/i }))
    expect(loadHistory()).toHaveLength(0)

    fireEvent.click(markDone())
    fireEvent.click(done())
    expect(tools()).toEqual(['kettlebell-complex'])
    expect(getTotalSessions()).toBe(1)
    expect(screen.getByText(/marked as done and saved/)).toHaveAttribute('aria-live', 'polite')

    fireEvent.click(screen.getByRole('button', { name: /generate complex/i }))
    fireEvent.click(markDone())
    expect(getTotalSessions()).toBe(2)
  })

  it('core activation logs the set shown', () => {
    render(<CoreActivation />)
    expect(loadHistory()).toHaveLength(0)
    fireEvent.click(markDone())
    expect(tools()).toEqual(['core-activation'])
    expect(done()).toHaveAttribute('aria-disabled', 'true')
  })

  it('HYROX modal logs from Mark as done', () => {
    render(<HyroxGenericModal isOpen onClose={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Generate Workout' }))
    expect(loadHistory()).toHaveLength(0)

    fireEvent.click(markDone())
    expect(tools()).toEqual(['hyrox-generic'])
    expect(loadHistory()[0].activity?.href).toMatch(/^\/hyrox-workout-generator\?/)
    expect(getTotalSessions()).toBe(1)
  })

  it('HYROX modal logs once when the guided timer finishes', async () => {
    render(<HyroxGenericModal isOpen onClose={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: 'Generate Workout' }))
    fireEvent.click(screen.getByRole('button', { name: 'Start workout' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Finish timer' }))

    expect(tools()).toEqual(['hyrox-generic'])
    expect(loadHistory()[0].targetTime).toBe(10)
    expect(done()).toBeInTheDocument()
    expect(getTotalSessions()).toBe(1)
  })

  it("logging today's HYROX WOD on one place shows it done on the others", () => {
    const today = todayDateKey()
    render(
      <>
        <div data-testid="card">
          <DailyHyroxWod daily={getDailyHyroxWod(today)} />
        </div>
        <div data-testid="dated">
          <DailyWod params={{ date: today }} />
        </div>
      </>
    )
    const card = within(screen.getByTestId('card'))
    const dated = within(screen.getByTestId('dated'))
    expect(loadHistory()).toHaveLength(0)

    fireEvent.click(card.getByRole('button', { name: 'Mark as done' }))
    expect(dated.getByRole('button', { name: 'Done' })).toBeInTheDocument()
    expect(card.getByRole('button', { name: 'Done' })).toBeInTheDocument()
    expect(tools()).toEqual(['hyrox-wod'])
  })

  it('History shows the tool, title and link for a logged workout', () => {
    logActivity(dailyHyroxActivity('2026-09-04', true, 'AMRAP'), 20)
    render(<History />)
    expect(screen.getByText(/Daily HYROX WOD/)).toBeInTheDocument()
    expect(screen.getByText('HYROX WOD of the day')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Open HYROX WOD of the day' })).toHaveAttribute(
      'href',
      '/hyrox-wod/2026-09-04'
    )
  })

  it('the home Continue tile opens a logged workout', () => {
    logActivity(dailyHyroxActivity('2026-09-04', true, 'AMRAP'), 20)
    render(<ContinueLastSession />)
    expect(screen.getByRole('link', { name: /open/i })).toHaveAttribute(
      'href',
      '/hyrox-wod/2026-09-04'
    )
  })
})
