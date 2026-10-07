import { test, expect } from '@playwright/test'

test('page loads without console errors', async ({ page }) => {
  // Why: a blank or broken page is the worst failure of a static site.
  const errors: string[] = []
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()) })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/')
  await expect(page.locator('main')).toContainText('Puerto Rico')
  expect(errors).toEqual([])
})
