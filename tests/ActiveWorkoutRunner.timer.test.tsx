import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ActiveWorkoutRunner from '@/components/ActiveWorkoutRunner'
import type { GeneratedWorkout } from '@/types/workouts'

const workout: GeneratedWorkout = {
  movements: [
    {
      exercise: {
        name: 'Burpee',
        type: ['total'],
        modality: 'reps',
        timePerStandardMeasure: 3,
        icon: 'burpee',
      },
      units: 10,
    },
  ],
  rounds: 2,
  estimatedTime: 300,
}

const T0 = new Date('2026-01-01T10:00:00Z').getTime()

function renderRunner() {
  return render(
    <ActiveWorkoutRunner
      isOpen
      onClose={() => {}}
      workout={workout}
      type="couplet"
      targetTime={300}
    />
  )
}

function clock() {
  return screen.getByText(/^\d{2}:\d{2}$/).textContent
}

describe('ActiveWorkoutRunner timer', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(T0)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('shows real elapsed time after the tab was throttled (system time jumps, one tick fires)', () => {
    renderRunner()
    expect(clock()).toBe('00:00')

    act(() => {
      vi.setSystemTime(T0 + 5 * 60 * 1000)
      vi.advanceTimersByTime(1000)
    })

    expect(clock()).toBe('05:01')
  })

  it('does not count time while paused, and resumes from where it left off', () => {
    renderRunner()

    act(() => {
      vi.advanceTimersByTime(3000)
    })
    expect(clock()).toBe('00:03')

    fireEvent.click(screen.getByRole('button', { name: 'Pause timer' }))

    act(() => {
      vi.setSystemTime(Date.now() + 60 * 1000)
      vi.advanceTimersByTime(1000)
    })
    expect(clock()).toBe('00:03')

    fireEvent.click(screen.getByRole('button', { name: 'Resume timer' }))

    act(() => {
      vi.setSystemTime(Date.now() + 2 * 60 * 1000)
      vi.advanceTimersByTime(1000)
    })
    expect(clock()).toBe('02:04')
  })

  it('clears the interval on unmount', () => {
    const setSpy = vi.spyOn(window, 'setInterval')
    const clearSpy = vi.spyOn(window, 'clearInterval')
    const { unmount } = renderRunner()
    const ids = setSpy.mock.results.map((r) => r.value)
    expect(ids.length).toBeGreaterThan(0)
    unmount()
    for (const id of ids) expect(clearSpy).toHaveBeenCalledWith(id)
  })
})
