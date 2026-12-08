import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { KettlebellComplexGenerator } from '@/components/KettlebellComplexGenerator'
import { generateHyroxGenericWorkout } from '@/lib/hyroxWorkoutGenerator'
import { lookupSeedTable } from '@/lib/hyroxSeedTable'
import type { HyroxWorkout } from '@/types/hyrox'

vi.mock('@/lib/hyroxWorkoutGenerator', () => ({
  generateHyroxGenericWorkout: vi.fn(),
}))
vi.mock('@/lib/hyroxSeedTable', () => ({
  lookupSeedTable: vi.fn(),
}))

const mockWorkout = {
  exercises: [
    { name: 'SkiErg', amountPerRound: 100, unit: 'distance' },
    { name: 'Wall Balls', amountPerRound: 20, unit: 'rep' },
    { name: 'Rowing', amountPerRound: 250, unit: 'distance' },
  ],
  rounds: 4,
  totalTimeRound: 25,
  restPeriodSeconds: 0,
  totalTimeWithRest: 100,
} as HyroxWorkout

function lastSourceUrl(): string {
  const calls = (fetch as ReturnType<typeof vi.fn>).mock.calls
  return JSON.parse(calls[calls.length - 1][1].body).sourceUrl
}

describe('feedback sourceUrl carries the generated workout', () => {
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', 'https://projektor.example.com/api/feedback/submit')
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
    vi.mocked(lookupSeedTable).mockReturnValue(null)
    vi.mocked(generateHyroxGenericWorkout).mockReturnValue(mockWorkout)
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('kettlebell complex sends the share link with the seed', async () => {
    render(<KettlebellComplexGenerator initialSeed="abc123" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))

    await waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(lastSourceUrl()).toContain('/kettlebell-complex-generator?')
    expect(lastSourceUrl()).toContain('abc123')
  })

  it('kettlebell complex resets the widget when regenerated', async () => {
    render(<KettlebellComplexGenerator initialSeed="abc123" />)
    await user.click(screen.getByLabelText(/rate this workout up/i))
    await screen.findByRole('status')

    await user.click(screen.getByRole('button', { name: /generate complex/i }))

    expect(await screen.findByLabelText(/rate this workout up/i)).toBeInTheDocument()
  })

  it('hyrox result sends the share link', async () => {
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)
    await user.click(screen.getByRole('button', { name: /Generate Workout/i }))
    await user.click(await screen.findByLabelText(/rate this workout up/i))

    await waitFor(() => expect(fetch).toHaveBeenCalled())
    expect(lastSourceUrl()).toContain('/hyrox-workout-generator?')
  })
})
