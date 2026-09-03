import { describe, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { expectToolBeforeSeoCopy } from './domOrder'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(''),
}))

import HyroxPacingCalculatorPage from '@/app/hyrox-pacing-calculator/page'

describe('HYROX Pacing Calculator page DOM order (IV-150, already correct)', () => {
  it('renders the tool before the SEO copy block', () => {
    render(<HyroxPacingCalculatorPage />)
    expectToolBeforeSeoCopy()
  })
})
