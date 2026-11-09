import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ActiveWorkoutRunner from '@/components/ActiveWorkoutRunner'
import { wodRunnerSteps } from '@/components/hyrox/WodOutput'

const ski = { name: 'SkiErg', amount: 250, unit: 'distance' as const }
const wb = { name: 'Wall Balls', amount: 15, unit: 'rep' as const }

describe('wodRunnerSteps', () => {
  it('makes one timed block for an AMRAP', () => {
    expect(
      wodRunnerSteps({ format: 'amrap', durationMinutes: 12, prescriptions: [ski, wb] })
    ).toEqual([
      { label: 'AMRAP 12 min', detail: '250m SkiErg · 15 reps Wall Balls', durationSeconds: 720 },
    ])
  })

  it('makes one timed step per EMOM interval, rotating stations', () => {
    const steps = wodRunnerSteps({
      format: 'emom',
      totalMinutes: 4,
      intervalSeconds: 60,
      rotation: [ski, wb],
    })
    expect(steps.map((s) => s.detail)).toEqual([
      '250m SkiErg',
      '15 reps Wall Balls',
      '250m SkiErg',
      '15 reps Wall Balls',
    ])
    expect(steps.every((s) => s.durationSeconds === 60)).toBe(true)
  })

  it('alternates work and rest for intervals, with no rest after the last round', () => {
    const steps = wodRunnerSteps({
      format: 'intervals',
      workSeconds: 40,
      restSeconds: 20,
      totalRounds: 2,
      rotation: [ski],
    })
    expect(steps.map((s) => [s.label, s.durationSeconds])).toEqual([
      ['Round 1 of 2 · Work', 40],
      ['Rest', 20],
      ['Round 2 of 2 · Work', 40],
    ])
  })

  it('keeps 21-15-9 untimed because it is for time', () => {
    const steps = wodRunnerSteps({
      format: '21-15-9',
      rounds: [
        { reps: 21, prescriptions: [wb] },
        { reps: 15, prescriptions: [wb] },
      ],
    })
    expect(steps).toHaveLength(2)
    expect(steps.every((s) => s.durationSeconds === undefined)).toBe(true)
  })
})

describe('runner countdown', () => {
  beforeEach(() => vi.useFakeTimers())
  afterEach(() => vi.useRealTimers())

  it('counts down a timed step and moves to the next one at zero', () => {
    render(
      <ActiveWorkoutRunner
        isOpen
        onClose={() => {}}
        steps={[
          { label: 'Interval 1 of 2', detail: '250m SkiErg', durationSeconds: 3 },
          { label: 'Interval 2 of 2', detail: '15 reps Wall Balls', durationSeconds: 3 },
        ]}
      />
    )
    expect(screen.getByLabelText('3 seconds left')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(1000)
    })
    expect(screen.getByLabelText('2 seconds left')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(2100)
    })
    expect(screen.getByText('Interval 2 of 2')).toBeInTheDocument()
  })
})
