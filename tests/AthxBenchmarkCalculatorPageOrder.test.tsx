import { describe, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { expectToolBeforeSeoCopy } from './domOrder'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(''),
  useRouter: () => ({ replace: vi.fn() }),
}))

import AthxBenchmarkCalculatorPage from '@/app/athx-benchmark-calculator/page'

describe('AthxBenchmarkCalculatorPage DOM order (IV-150)', () => {
  it('renders the tool before the SEO copy block', () => {
    render(<AthxBenchmarkCalculatorPage />)
    expectToolBeforeSeoCopy()
  })
})
