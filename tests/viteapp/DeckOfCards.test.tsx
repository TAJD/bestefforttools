import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { DeckOfCards } from '@/viteapp/pages/DeckOfCards'

describe('DeckOfCards', () => {
  it('renders the tool and links home', () => {
    render(<DeckOfCards />)

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('href', '/')
    expect(screen.getByTestId('tool')).toBeInTheDocument()
  })

  it('renders the FAQ section', () => {
    render(<DeckOfCards />)

    expect(screen.getByText('What is a deck of cards workout?')).toBeInTheDocument()
  })

  it('renders the software application JSON-LD', () => {
    const { container } = render(<DeckOfCards />)

    const script = container.querySelector('script[type="application/ld+json"]')
    expect(script).not.toBeNull()
    expect(JSON.parse(script!.innerHTML)).toMatchObject({ '@type': 'SoftwareApplication' })
  })
})
