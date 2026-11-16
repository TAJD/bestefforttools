import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import WorkoutGenerator from '@/components/WorkoutGenerator'
import { generateWorkout, replaceMovement } from '@/lib/workoutGenerator'
import { EXERCISES } from '@/lib/workoutConstants'
import type { GeneratedWorkout, WorkoutMovement } from '@/types/workouts'
import type { HistoryEntry } from '@/lib/workoutHistory'

vi.mock('@/lib/workoutGenerator', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/lib/workoutGenerator')>()),
  generateWorkout: vi.fn(),
  findSubstitute: vi.fn(),
  replaceMovement: vi.fn(),
}))

const ex = (name: string) => EXERCISES.find((e) => e.name === name)!
const mv = (name: string, units = 10): WorkoutMovement => ({ exercise: ex(name), units })
const workoutA: GeneratedWorkout = {
  movements: [mv('Push-up'), mv('Squat')],
  rounds: 5,
  estimatedTime: 600,
}
const workoutB: GeneratedWorkout = {
  movements: [mv('Lunge'), mv('Burpee')],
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
    await screen.findByRole('button', { name: 'Replace Push-up' })
    fireEvent.click(screen.getByRole('button', { name: /generate another/i }))
    await screen.findByRole('button', { name: 'Replace Lunge' })
    await waitFor(() => expect(history()).toHaveLength(2))
  }

  it('saving RPE on a workout loaded from history updates that entry only', async () => {
    await generateAThenB()
    fireEvent.click(screen.getByRole('button', { name: 'View workout history' }))
    const entries = screen.getAllByRole('button', { name: /Total Body · Couplet/ })
    fireEvent.click(entries[1])
    fireEvent.click(await screen.findByRole('button', { name: /log how hard it felt/i }))
    fireEvent.change(await screen.findByLabelText('RPE for Push-up'), { target: { value: '7' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save RPE' }))

    await waitFor(() => expect(byFirstMove('Push-up').rpePerMovement?.[0]).toBe(7))
    expect(byFirstMove('Lunge').rpePerMovement).toBeUndefined()
  })

  it('after Replace, RPE is not attributed to the swapped-out movement', async () => {
    await generateAThenB()
    vi.mocked(replaceMovement).mockReturnValueOnce(mv('Row'))
    fireEvent.click(screen.getByRole('button', { name: /log how hard it felt/i }))
    fireEvent.change(screen.getByLabelText('RPE for Lunge'), { target: { value: '8' } })
    fireEvent.click(screen.getAllByRole('button', { name: /replace/i })[0])
    await screen.findByLabelText('RPE for Row')
    expect(screen.getByLabelText('RPE for Row')).toHaveValue('')
    fireEvent.change(screen.getByLabelText('RPE for Row'), { target: { value: '6' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save RPE' }))

    await waitFor(() => {
      const e = history().find((h) => h.workout.movements[1].exercise.name === 'Burpee')!
      expect(e.workout.movements[0].exercise.name).toBe('Row')
      expect(e.rpePerMovement?.[0]).toBe(6)
    })
  })
})
