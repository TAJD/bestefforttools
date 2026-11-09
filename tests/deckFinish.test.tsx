import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import DeckOfCardsWorkoutGenerator from '@/components/DeckOfCardsWorkoutGenerator'

describe('Deck of Cards finish flow', () => {
  it('asks before ending and then shows a summary of reps per exercise', async () => {
    const user = userEvent.setup()
    render(<DeckOfCardsWorkoutGenerator />)
    await user.click(screen.getByRole('button', { name: /start workout/i }))
    await user.click(screen.getByRole('button', { name: /next card/i }))

    await user.click(screen.getByRole('button', { name: 'End' }))
    expect(screen.getByText(/End now\? You've done 2 of 52 cards/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Keep going' }))
    expect(screen.getByRole('button', { name: /next card/i })).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'End' }))
    await user.click(screen.getByRole('button', { name: 'Yes, end' }))

    expect(screen.getByText('Workout ended')).toBeInTheDocument()
    expect(screen.getByText(/2 of 52 cards/)).toBeInTheDocument()
    expect(screen.getAllByText(/\d+ reps$/)).toHaveLength(4)

    await user.click(screen.getByRole('button', { name: 'Done' }))
    expect(screen.getByRole('button', { name: /start workout/i })).toBeInTheDocument()
  })
})
