import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { SettingsReset } from '@/viteapp/pages/SettingsReset'

const resetEverything = vi.fn()

vi.mock('@/lib/userPrefs', () => ({
  ALL_STORAGE_KEYS: ['a', 'b'],
  resetEverything: () => resetEverything(),
}))

describe('SettingsReset', () => {
  it('only enables the wipe button once RESET is typed', async () => {
    const user = userEvent.setup()
    render(<SettingsReset />)

    const button = screen.getByRole('button', { name: 'Wipe all local data' })
    expect(button).toBeDisabled()

    await user.type(screen.getByLabelText(/Type/), 'RESET')
    expect(button).toBeEnabled()

    await user.click(button)
    expect(resetEverything).toHaveBeenCalled()
    expect(screen.getByText('All local data cleared')).toBeInTheDocument()
  })
})
