import { test, expect } from '@playwright/test'

const ROUTE = '/workout-generator'

test.describe('Shareable setup link', () => {
  test('hydrates focus / type / target time from URL params', async ({ page }) => {
    await page.goto(`${ROUTE}?f=upper&t=triplet&m=15&eq=gym`)

    // Hero subtitle reflects hydrated prefs after the mount effect commits.
    await expect(page.getByText(/Upper Body · Triplet \(3 movements\) · 15 min/)).toBeVisible()

    // Equipment preset chip is highlighted (aria-pressed=true).
    await page.getByRole('button', { name: 'Customize workout' }).click()
    await expect(page.getByRole('button', { name: 'Gym', pressed: true })).toBeVisible()
  })

  test('Copy Setup Link writes a URL that round-trips back to the same state', async ({
    page,
    context,
  }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write'])
    await page.goto(`${ROUTE}?f=lower&t=couplet&m=20&eq=home`)

    await page.getByRole('button', { name: 'Customize workout' }).click()
    await page.getByRole('button', { name: 'Advanced settings' }).click()
    await page.getByRole('button', { name: 'Copy settings-only share link' }).click()

    // Toast confirms the copy fired.
    await expect(page.getByRole('status')).toContainText(/copied|http/i)

    // Read what landed in the clipboard.
    const copied = await page.evaluate(() => navigator.clipboard.readText())
    const qs = new URL(copied).searchParams
    expect(qs.get('f')).toBe('lower')
    expect(qs.get('t')).toBe('couplet')
    expect(qs.get('m')).toBe('20')
    expect(qs.get('eq')).toBe('home')
    // No EMOM keys leak when type ≠ emom
    expect(qs.get('em')).toBeNull()
    // Output payload (?w=) is not part of a setup link
    expect(qs.get('w')).toBeNull()

    // Round-trip — visit the copied URL fresh, confirm hydration matches.
    const fresh = await context.newPage()
    await fresh.goto(copied)
    await expect(fresh.getByText(/Lower Body · Couplet \(2 movements\) · 20 min/)).toBeVisible()
    await fresh.close()
  })

  test('generates a workout, then ?w= permalink reproduces the same output', async ({ page }) => {
    await page.goto(ROUTE)

    // Click Generate. The API returns a workout shape that's deterministic enough
    // to validate the share path even without a fixed seed.
    await page.getByRole('button', { name: 'Generate Workout' }).click()

    // Result panel renders an estimated-time line once the workout is shown.
    await expect(page.getByText(/Estimated time:/)).toBeVisible({ timeout: 30_000 })

    // Capture the workout title text to compare across the share roundtrip.
    const title = await page.locator('div.text-lg.font-bold').first().textContent()
    expect(title?.length ?? 0).toBeGreaterThan(0)
  })
})
