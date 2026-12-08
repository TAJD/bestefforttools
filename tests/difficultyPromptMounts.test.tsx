import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'

import WorkoutGenerator from '@/components/WorkoutGenerator'
import { HyroxGenericModal } from '@/components/HyroxGenericModal'
import { generateHyroxGenericWorkout } from '@/lib/hyroxWorkoutGenerator'
import { lookupSeedTable } from '@/lib/hyroxSeedTable'
import type { HyroxWorkout } from '@/types/hyrox'

vi.mock('@/lib/hyroxWorkoutGenerator', () => ({
  generateHyroxGenericWorkout: vi.fn(),
}))
vi.mock('@/lib/hyroxSeedTable', () => ({
  lookupSeedTable: vi.fn(),
}))

const PROMPT = 'How was the difficulty?'
const store = new Map<string, string>()

const mockWorkout = {
  exercises: [
    { name: 'SkiErg', amountPerRound: 100, unit: 'distance' },
    { name: 'Wall Balls', amountPerRound: 20, unit: 'rep' },
  ],
  rounds: 1,
  totalTimeRound: 25,
  restPeriodSeconds: 0,
  totalTimeWithRest: 100,
} as HyroxWorkout

async function finishRunner() {
  for (let i = 0; i < 60; i++) {
    const finish = screen.queryByRole('button', { name: 'Finish workout' })
    if (finish) return fireEvent.click(finish)
    fireEvent.click(await screen.findByRole('button', { name: /^(Next step|Finish workout)$/ }))
  }
}

describe('difficulty prompt mounts', () => {
  beforeEach(() => {
    store.clear()
    vi.mocked(generateHyroxGenericWorkout).mockClear()
    vi.mocked(window.localStorage.getItem).mockImplementation((k) => store.get(k) ?? null)
    vi.mocked(window.localStorage.setItem).mockImplementation((k, v) => {
      store.set(k, String(v))
    })
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', 'https://projektor.example.com/api/feedback/submit')
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_TOKEN', 'fs_test_token')
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response(null, { status: 201 })))
  })

  afterEach(() => {
    vi.unstubAllEnvs()
    vi.unstubAllGlobals()
    window.history.replaceState(null, '', '/')
  })

  it('workout generator: absent while the runner is open, present after Done, gone on restart', async () => {
    window.history.replaceState(null, '', '/workout-generator?seed=abc123&f=total&t=couplet&m=10')
    render(<WorkoutGenerator />)
    fireEvent.click(await screen.findByRole('button', { name: 'Start active workout' }))
    await screen.findByRole('dialog', { name: 'Active workout' })
    expect(screen.queryByText(PROMPT)).not.toBeInTheDocument()

    await finishRunner()
    expect(await screen.findByText('Workout complete')).toBeInTheDocument()
    expect(await screen.findByText(PROMPT)).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Start active workout' }))
    expect(screen.queryByText('Workout complete')).not.toBeInTheDocument()
    expect(screen.queryByText(PROMPT)).not.toBeInTheDocument()
  })

  it('workout generator: focus lands on the named complete card and the first Tab reaches an answer', async () => {
    window.history.replaceState(null, '', '/workout-generator?seed=abc123&f=total&t=couplet&m=10')
    render(<WorkoutGenerator />)
    fireEvent.click(await screen.findByRole('button', { name: 'Start active workout' }))
    await finishRunner()
    await screen.findByText(PROMPT)
    const card = screen.getByText('Workout complete').closest('[tabindex="-1"]')
    expect(card).toHaveFocus()
    expect(screen.getByRole('group', { name: 'Workout complete' })).toBe(card)
    const user = userEvent.setup()
    await user.tab()
    expect(screen.getByRole('button', { name: 'Too easy' })).toHaveFocus()
  })

  it('hyrox: focus lands on the complete card after finishing', async () => {
    vi.mocked(lookupSeedTable).mockReturnValue(null)
    vi.mocked(generateHyroxGenericWorkout).mockReturnValue(mockWorkout)
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /Generate Workout/i }))
    fireEvent.click(await screen.findByRole('button', { name: 'Start workout' }))
    await finishRunner()
    await screen.findByText(PROMPT)
    expect(screen.getByText('Workout complete').closest('[tabindex="-1"]')).toHaveFocus()
  })

  it('hyrox: regenerating clears the old completion card and prompt', async () => {
    vi.mocked(lookupSeedTable).mockReturnValue(null)
    vi.mocked(generateHyroxGenericWorkout).mockReturnValue(mockWorkout)
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /Generate Workout/i }))
    fireEvent.click(await screen.findByRole('button', { name: 'Start workout' }))
    await finishRunner()
    expect(await screen.findByText('Workout complete')).toBeInTheDocument()

    vi.mocked(generateHyroxGenericWorkout).mockReturnValue({ ...mockWorkout })
    fireEvent.click(screen.getByRole('button', { name: /Generate Workout/i }))
    await vi.waitFor(() => expect(generateHyroxGenericWorkout).toHaveBeenCalledTimes(2))
    await vi.waitFor(() => expect(screen.queryByText('Workout complete')).not.toBeInTheDocument())
    expect(screen.queryByText(PROMPT)).not.toBeInTheDocument()
  })

  it('workout generator keeps the log hint when feedback is disabled', async () => {
    vi.stubEnv('NEXT_PUBLIC_FEEDBACK_ENDPOINT', '')
    window.history.replaceState(null, '', '/workout-generator?seed=abc123&f=total&t=couplet&m=10')
    render(<WorkoutGenerator />)
    fireEvent.click(await screen.findByRole('button', { name: 'Start active workout' }))
    await finishRunner()
    expect(await screen.findByText(/How hard did it feel\? Log it below\./)).toBeInTheDocument()
  })

  it('hyrox finish shows the prompt with the modal generatorId', async () => {
    vi.mocked(lookupSeedTable).mockReturnValue(null)
    vi.mocked(generateHyroxGenericWorkout).mockReturnValue(mockWorkout)
    render(<HyroxGenericModal isOpen={true} onClose={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /Generate Workout/i }))
    fireEvent.click(await screen.findByRole('button', { name: 'Start workout' }))
    await finishRunner()
    fireEvent.click(await screen.findByRole('button', { name: 'Too hard' }))

    await vi.waitFor(() => expect(fetch).toHaveBeenCalled())
    const body = JSON.parse(String(vi.mocked(fetch).mock.calls[0][1]?.body))
    expect(body.body).toContain('[gen:hyrox-generic-modal]')
    expect(body.body).toContain('[difficulty:hard]')
  })
})
