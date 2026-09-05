import { describe, it, expect, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import { Profile } from '@/viteapp/pages/Profile'

vi.mock('@/lib/userPrefs', () => ({
  loadPrefs: () => ({ profile: { weightKg: 80 } }),
  setProfile: vi.fn(),
}))

describe('Profile', () => {
  it('shows a kcal estimate once weight is hydrated', async () => {
    render(<Profile />)

    await waitFor(() => {
      expect(screen.getByText(/20-min total-body session/)).toBeInTheDocument()
    })
  })

  it('links to goals', async () => {
    render(<Profile />)

    await waitFor(() => {
      expect(screen.getByRole('link', { name: 'Set goals →' })).toHaveAttribute('href', '/goals')
    })
  })
})
