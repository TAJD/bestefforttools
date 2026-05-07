import { describe, it, expect } from 'vitest'
import { axe } from 'vitest-axe'
import { render } from '@testing-library/react'
import type { SharePayload } from '@/lib/sharePayload'

import { WorkoutShareCard } from '@/components/WorkoutShareCard'
import { ContinueLastSession } from '@/components/ContinueLastSession'

const fakePayload: SharePayload = {
  badge: 'COUPLET',
  eyebrow: 'Total Body · 6 min target',
  headline: '6 min · 1 movement',
  rows: [{ primary: '12 reps', secondary: 'Push-ups' }],
  footnote: '3 rounds',
  footerUrl: 'ironvolume.com/workout-generator?seed=abc123',
  footerPill: 'Seed abc123',
}

describe('Accessibility (axe-core)', () => {
  it('WorkoutShareCard has no detectable a11y violations', async () => {
    const { container } = render(<WorkoutShareCard payload={fakePayload} />)
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })

  it('ContinueLastSession is empty when there is no history (renders nothing — trivially clean)', async () => {
    const { container } = render(<ContinueLastSession />)
    const results = await axe(container)
    expect(results.violations).toEqual([])
  })
})
