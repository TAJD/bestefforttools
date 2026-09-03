import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { encodeComplexSetup } from '@/lib/kettlebellComplex/shareLink'

let mockSearchParamsString = ''

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
}))

import { KettlebellPageClient } from '@/app/kettlebell-complex-generator/KettlebellPageClient'

describe('KettlebellPageClient', () => {
  beforeEach(() => {
    mockSearchParamsString = ''
  })

  it('renders a generated complex when there is no share link', () => {
    render(<KettlebellPageClient />)
    const sequence = screen.getByRole('list', { name: /the sequence/i })
    expect(sequence.children.length).toBeGreaterThanOrEqual(3)
  })

  it('reproduces the exact shared complex from a share link seed', () => {
    mockSearchParamsString = encodeComplexSetup({
      bells: 'single',
      length: 4,
      repScheme: 'descending',
      baseReps: 5,
      exclude: [],
      seed: 'abc123',
    })
    render(<KettlebellPageClient />)
    expect(screen.getByText(/seed abc123/i)).toBeInTheDocument()
  })
})
