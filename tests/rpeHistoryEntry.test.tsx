import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { generateWorkout, replaceMovement } from '@/lib/workoutGenerator'
import { EXERCISES } from '@/lib/workoutConstants'
import type { GeneratedWorkout, WorkoutMovement } from '@/types/workouts'
import type { HistoryEntry } from '@/lib/workoutHistory'

vi.mock('@/lib/workoutGenerator', () => ({
  generateWorkout: vi.fn(),
  findSubstitute: vi.fn(),
  replaceMovement: vi.fn(),
}))

const ex = (name: string) => EXERCISES.find((e) => e.name === name)!
const mv = (name: string, units = 10): WorkoutMovement => ({ exercise: ex(name), units })
const workoutA: GeneratedWorkout = {
  movements: [mv('Push-ups'), mv('Squats')],
  rounds: 5,
  estimatedTime: 600,
}
const workoutB: GeneratedWorkout = {
  movements: [mv('Lunges'), mv('Burpees')],
  rounds: 5,
  estimatedTime: 600,
}

const store = new Map<string, string>()
const history = (): HistoryEntry[] =>
  JSON.parse(store.get('ironvolume.workoutHistory.v1') ?? '[]') as HistoryEntry[]
const byFirstMove = (name: string) =>
  history().find((e) => e.workout.movements[0].exercise.name === name)!

describe('IV-338: RPE goes to the right history entry', () => {
  beforeEach(() => {
    store.clear()
    vi.mocked(window.localStorage.getItem).mockImplementation((k) => store.get(k) ?? null)
    vi.mocked(window.localStorage.setItem).mockImplementation((k, v) => {
      store.set(k, String(v))
    })
    vi.mocked(generateWorkout).mockReset()
  })

  async function generateAThenB() {
    vi.mocked(generateWorkout).mockReturnValueOnce(workoutA).mockReturnValueOnce(workoutB)
    render(<WorkoutGenerator />)
    fireEvent.click(await screen.findByRole('button', { name: /generate workout/i }))
    await screen.findByLabelText('RPE for Push-ups')
    fireEvent.click(screen.getByRole('button', { name: /generate another/i }))
    await screen.findByLabelText('RPE for Lunges')
    await waitFor(() => expect(history()).toHaveLength(2))
  }

  it('saving RPE on a workout loaded from history updates that entry only', async () => {
    await generateAThenB()
    fireEvent.click(screen.getByRole('button', { name: 'View workout history' }))
    const entries = screen.getAllByRole('button', { name: /Total Body · Couplet/ })
    fireEvent.click(entries[1])
    fireEvent.change(await screen.findByLabelText('RPE for Push-ups'), { target: { value: '7' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save RPE' }))

    await waitFor(() => expect(byFirstMove('Push-ups').rpePerMovement?.[0]).toBe(7))
    expect(byFirstMove('Lunges').rpePerMovement).toBeUndefined()
  })

  it('after Replace, RPE is not attributed to the swapped-out movement', async () => {
    await generateAThenB()
    vi.mocked(replaceMovement).mockReturnValueOnce(mv('Rows'))
    fireEvent.change(screen.getByLabelText('RPE for Lunges'), { target: { value: '8' } })
    fireEvent.click(screen.getAllByRole('button', { name: /replace/i })[0])
    await screen.findByLabelText('RPE for Rows')
    expect(screen.getByLabelText('RPE for Rows')).toHaveValue(null)
    fireEvent.change(screen.getByLabelText('RPE for Rows'), { target: { value: '6' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save RPE' }))

    await waitFor(() => {
      const e = history().find((h) => h.workout.movements[1].exercise.name === 'Burpees')!
      expect(e.workout.movements[0].exercise.name).toBe('Rows')
      expect(e.rpePerMovement?.[0]).toBe(6)
    })
  })
})
