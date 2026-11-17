import { fireEvent, screen } from '@testing-library/react'

export async function openCustomize() {
  fireEvent.click(screen.getByRole('button', { name: /customize workout/i }))
  await screen.findByRole('radio', { name: 'Couplet' })
}

export async function clickCopySetupLink() {
  fireEvent.click(
    await screen.findByRole('button', { name: /copy settings(-only)? (share )?link/i })
  )
}

export async function openAdvancedSettings() {
  await openCustomize()
  fireEvent.click(screen.getByRole('button', { name: /advanced settings/i }))
}
