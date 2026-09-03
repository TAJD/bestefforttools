import { describe, it, vi } from 'vitest'
import { render } from '@testing-library/react'
import { expectToolBeforeSeoCopy } from './domOrder'

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(''),
}))

import Page from '@/app/deckofcards/page'

describe('Deck of Cards page DOM order (IV-150)', () => {
  it('renders the tool before the SEO copy block', () => {
    render(<Page />)
    expectToolBeforeSeoCopy()
  })
})
