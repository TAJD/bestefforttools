import { test, expect } from '@playwright/test'

test.describe('QuickStartGuide localStorage persistence', () => {
  test('expand/collapse state survives a reload', async ({ page }) => {
    await page.goto('/hyrox-workout-generator/')

    const toggle = page.getByRole('button', { name: /How This Works/ })
    await expect(toggle).toHaveAttribute('aria-expanded', 'false')

    await toggle.click()
    await expect(toggle).toHaveAttribute('aria-expanded', 'true')

    await page.reload()
    await expect(page.getByRole('button', { name: /How This Works/ })).toHaveAttribute(
      'aria-expanded',
      'true'
    )

    await page.getByRole('button', { name: /How This Works/ }).click()
    await expect(page.getByRole('button', { name: /How This Works/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    )

    await page.reload()
    await expect(page.getByRole('button', { name: /How This Works/ })).toHaveAttribute(
      'aria-expanded',
      'false'
    )
  })
})
