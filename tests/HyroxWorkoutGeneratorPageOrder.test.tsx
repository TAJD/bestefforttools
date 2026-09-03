import { describe, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { expectToolBeforeSeoCopy } from './domOrder'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(''),
}))

import WorkoutPage from '@/app/hyrox-workout-generator/page'

describe('HYROX Workout Generator page DOM order (IV-150, already correct)', () => {
  it('renders the tool before the SEO copy block', () => {
    render(<WorkoutPage />)
    expectToolBeforeSeoCopy()
  })
})
