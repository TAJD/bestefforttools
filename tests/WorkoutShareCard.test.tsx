import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { WorkoutShareCard } from '@/components/WorkoutShareCard'
import type { SharePayload } from '@/lib/sharePayload'

const basePayload: SharePayload = {
  badge: 'COUPLET',
  eyebrow: 'Total Body · 6 min target',
  headline: '6 min · 2 movements',
  rows: [
    { primary: '12 reps', secondary: 'Push-ups' },
    { primary: '18 reps', secondary: 'Air Squats' },
  ],
  footnote: '3 rounds',
  footerUrl: 'ironvolume.com/workout-generator',
}

describe('WorkoutShareCard', () => {
  it('renders rows, brand header, headline, and footnote', () => {
    const { getByText } = render(<WorkoutShareCard payload={basePayload} />)
    expect(getByText(/Iron Volume/)).toBeTruthy()
    expect(getByText(/Push-ups/)).toBeTruthy()
    expect(getByText(/Air Squats/)).toBeTruthy()
    expect(getByText(/12 reps/)).toBeTruthy()
    expect(getByText(/18 reps/)).toBeTruthy()
    expect(getByText(/3 rounds/)).toBeTruthy()
  })

  it('shows the footer pill and footer URL when provided', () => {
    const { getByText } = render(
      <WorkoutShareCard
        payload={{
          ...basePayload,
          footerUrl: 'ironvolume.com/workout-generator?seed=abc123',
          footerPill: 'Seed abc123',
        }}
      />
    )
    expect(getByText(/Seed abc123/)).toBeTruthy()
    expect(getByText(/ironvolume\.com\/workout-generator\?seed=abc123/)).toBeTruthy()
  })

  it('omits the footer pill when not provided', () => {
    const { queryByText, getByText } = render(<WorkoutShareCard payload={basePayload} />)
    expect(queryByText(/Seed [a-z0-9]+/)).toBeNull()
    expect(getByText('ironvolume.com/workout-generator')).toBeTruthy()
  })

  it('renders an arbitrary eyebrow (e.g. reps target instead of minutes)', () => {
    const { getByText } = render(
      <WorkoutShareCard payload={{ ...basePayload, eyebrow: 'Total Body · 150 reps target' }} />
    )
    expect(getByText(/150 reps target/)).toBeTruthy()
  })
})
