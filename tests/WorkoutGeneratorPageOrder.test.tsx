import { describe, it } from 'vitest'
import { render } from '@testing-library/react'
import { expectToolBeforeSeoCopy } from './domOrder'
import WorkoutPage from '@/app/workout-generator/page'

describe('WorkoutPage DOM order (IV-150)', () => {
  it('renders the tool before the SEO copy block', () => {
    render(<WorkoutPage />)
    expectToolBeforeSeoCopy()
  })
})
