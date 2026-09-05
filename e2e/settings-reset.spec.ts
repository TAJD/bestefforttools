import { test, expect } from '@playwright/test'

const ROUTE = '/settings/reset'

test.describe('Settings reset flow', () => {
  test('wipe button stays disabled until RESET is typed', async ({ page }) => {
    await page.goto(ROUTE)

    const wipeButton = page.getByRole('button', { name: 'Wipe all local data' })
    await expect(wipeButton).toBeDisabled()

    await page.getByLabel(/Type RESET to confirm/).fill('reset')
    await expect(wipeButton).toBeEnabled()

    await page.getByLabel(/Type RESET to confirm/).fill('nope')
    await expect(wipeButton).toBeDisabled()
  })

  test('confirming wipes localStorage and shows the done state', async ({ page }) => {
    await page.goto(ROUTE)

    await page.evaluate(() => {
      window.localStorage.setItem('ironvolume.workoutHistory.v1', '[{"fake":"entry"}]')
      window.localStorage.setItem('ironvolume.prefs.v1', '{"fake":"prefs"}')
    })

    await page.getByLabel(/Type RESET to confirm/).fill('RESET')
    await page.getByRole('button', { name: 'Wipe all local data' }).click()

    await expect(page.getByRole('heading', { name: 'All local data cleared' })).toBeVisible()

    const remaining = await page.evaluate(() => ({
      history: window.localStorage.getItem('ironvolume.workoutHistory.v1'),
      prefs: window.localStorage.getItem('ironvolume.prefs.v1'),
    }))
    expect(remaining.history).toBeNull()
    expect(remaining.prefs).toBeNull()

    await expect(page.getByRole('link', { name: 'Back home' })).toHaveAttribute('href', '/')
    await expect(page.getByRole('link', { name: 'Generate a workout' })).toHaveAttribute(
      'href',
      '/workout-generator'
    )
  })
})
