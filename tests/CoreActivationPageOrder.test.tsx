import { describe, it } from 'vitest'
import { render } from '@testing-library/react'
import { expectToolBeforeSeoCopy } from './domOrder'
import CoreActivationPage from '@/app/core-activation/page'

describe('CoreActivationPage DOM order (IV-150)', () => {
  it('renders the tool before the SEO copy block', () => {
    render(<CoreActivationPage />)
    expectToolBeforeSeoCopy()
  })
})
