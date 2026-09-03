import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'

let mockSearchParamsString = ''

vi.mock('next/navigation', () => ({
  useSearchParams: () => new URLSearchParams(mockSearchParamsString),
}))

import { DeckPageClient } from '@/app/deckofcards/DeckPageClient'

describe('DeckPageClient', () => {
  beforeEach(() => {
    mockSearchParamsString = ''
  })

  it('renders the default exercises when there is no share link', () => {
    render(<DeckPageClient />)
    expect(screen.getByLabelText('Spades ♠')).toHaveValue('Push-ups')
  })

  it('hydrates exercises from a share link query on the client', () => {
    mockSearchParamsString = 'deck=Rows%7CLunges%7CDips%7CJumps'
    render(<DeckPageClient />)
    expect(screen.getByLabelText('Spades ♠')).toHaveValue('Rows')
    expect(screen.getByLabelText('Hearts ♥')).toHaveValue('Lunges')
    expect(screen.getByLabelText('Clubs ♣')).toHaveValue('Dips')
    expect(screen.getByLabelText('Diamonds ♦')).toHaveValue('Jumps')
  })
})
