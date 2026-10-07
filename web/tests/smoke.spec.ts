import { test, expect } from '@playwright/test'

test('page loads, nav scrolls to sections, no console errors', async ({ page }) => {
  // Why: a blank or broken page is the worst failure of a static site; nav is the only way to reach Explore/About.
  const errors: string[] = []
  // Google Fonts may be unreachable in CI sandboxes; that must not fail the app test.
  page.on('console', (m) => {
    if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com/.test(m.location().url)) errors.push(m.text())
  })
  page.on('pageerror', (e) => errors.push(String(e)))
  await page.goto('/')
  await expect(page.locator('h1').first()).toHaveText('The story')
  for (const [label, id] of [['Explore', 'explore'], ['About the data', 'data'], ['About the project', 'project'], ['Story', 'story']]) {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: label }).click()
    await expect(page).toHaveURL(new RegExp(`#${id}$`))
    await expect(page.locator(`#${id}`)).toBeInViewport()
    await expect(page.getByRole('navigation').getByRole('link', { name: label })).toHaveAttribute('aria-current', 'true')
  }
  await expect(page.locator('footer')).toContainText('Prototype, October 2026')
  expect(errors).toEqual([])
})
