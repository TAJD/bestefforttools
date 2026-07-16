import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DeckOfCardsWorkoutGenerator from '@/components/DeckOfCardsWorkoutGenerator'

const ENDPOINT = 'https://projektor.example.com/api/feedback/submit'
const TOKEN = 'fs_test_token'

describe('DeckOfCardsWorkoutGenerator feedback widget', () => {
  let user: ReturnType<typeof userEvent.setup>

  beforeEach(() => {
    user = userEvent.setup()
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', ENDPOINT)
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', TOKEN)
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('does not render feedback controls before the workout starts', () => {
    render(
      <DeckOfCardsWorkoutGenerator
        initialExercises={['Push-ups', 'Squats', 'Sit-ups', 'Burpees']}
      />
    )
    expect(screen.queryByLabelText(/rate this workout up/i)).not.toBeInTheDocument()
  })

  it('renders the feedback widget once a workout is started', async () => {
    render(
      <DeckOfCardsWorkoutGenerator
        initialExercises={['Push-ups', 'Squats', 'Sit-ups', 'Burpees']}
      />
    )
    await user.click(screen.getByRole('button', { name: /start workout/i }))

    expect(screen.getByLabelText(/rate this workout up/i)).toBeInTheDocument()
  })
})
