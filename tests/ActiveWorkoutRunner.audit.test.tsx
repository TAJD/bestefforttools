import React from 'react'
import { act, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import ActiveWorkoutRunner, { type RunnerStep } from '@/components/ActiveWorkoutRunner'

const T0 = new Date('2026-01-01T10:00:00Z').getTime()

const advance = (seconds: number) =>
  act(() => {
    vi.advanceTimersByTime(seconds * 1000)
  })

function renderRunner(steps: RunnerStep[], onClose = vi.fn()) {
  render(<ActiveWorkoutRunner isOpen onClose={onClose} steps={steps} />)
  return onClose
}

describe('ActiveWorkoutRunner (IV-404)', () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(T0)
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('does not restart a single timed step when Space is pressed', () => {
    renderRunner([{ label: 'Work', detail: 'Plank', durationSeconds: 60 }])
    advance(20)
    expect(screen.getByLabelText('40 seconds left')).toBeInTheDocument()

    fireEvent.keyDown(window, { key: ' ' })
    advance(1)

    expect(screen.getByLabelText('39 seconds left')).toBeInTheDocument()
  })

  it('signals when the final timed step ends', () => {
    renderRunner([{ label: 'Work', detail: 'Plank', durationSeconds: 5 }])
    advance(6)

    expect(screen.getByText(/time is up — press done/i)).toBeInTheDocument()
    expect(screen.getByRole('status')).toHaveTextContent('Time is up. Press Done to finish.')
  })

  it('starts with focus on the primary action and confirms before exiting mid-workout', () => {
    const onClose = renderRunner([
      { label: 'Round 1', detail: '10 Burpees' },
      { label: 'Round 2', detail: '10 Burpees' },
    ])
    expect(screen.getByRole('button', { name: 'Next step' })).toHaveFocus()

    advance(3)
    fireEvent.click(screen.getByRole('button', { name: 'Exit workout' }))
    expect(onClose).not.toHaveBeenCalled()

    fireEvent.click(screen.getByRole('button', { name: 'Keep going' }))
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Exit workout' }))
    fireEvent.click(screen.getByRole('button', { name: 'End workout' }))
    expect(onClose).toHaveBeenCalledTimes(1)
  })
})
