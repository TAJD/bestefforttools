import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { EXERCISE_LIST_VERSION } from '@/lib/workoutConstants'

const store = new Map<string, string>()
const NOTICE = /older exercise list/i

describe('IV-380: seed links made with an older exercise list', () => {
  beforeEach(() => {
    store.clear()
    vi.mocked(window.localStorage.getItem).mockImplementation((k) => store.get(k) ?? null)
    vi.mocked(window.localStorage.setItem).mockImplementation((k, v) => {
      store.set(k, String(v))
    })
  })
  afterEach(() => window.history.replaceState(null, '', '/'))

  it('warns that an unversioned seed link may not replay', async () => {
    window.history.replaceState(null, '', '/workout-generator?seed=abc123&f=total&t=couplet&m=10')
    render(<WorkoutGenerator />)
    expect(await screen.findByText(NOTICE)).toBeInTheDocument()
  })

  it('does not warn for a link stamped with the current version', async () => {
    window.history.replaceState(
      null,
      '',
      `/workout-generator?seed=abc123&v=${EXERCISE_LIST_VERSION}&f=total&t=couplet&m=10`
    )
    render(<WorkoutGenerator />)
    expect(await screen.findByRole('button', { name: 'Start active workout' })).toBeInTheDocument()
    expect(screen.queryByText(NOTICE)).not.toBeInTheDocument()
  })
})
