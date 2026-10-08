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

test('language toggle shows a Spanish notice and keeps the page in English', async ({ page }) => {
  // Why: S5 skeleton — Spanish is not written yet; the page must say so honestly in Spanish, not pretend to be translated.
  await page.goto('/')
  await page.getByRole('button', { name: 'Español' }).click()
  const banner = page.locator('.lang__banner')
  await expect(banner).toHaveAttribute('lang', 'es')
  await expect(banner).toContainText('en preparación')
  await expect(page.locator('h1').first()).toHaveText('The story')
  await page.getByRole('button', { name: 'English' }).click()
  await expect(banner).toHaveCount(0)
})

test('page has a title, description, social tags and a favicon', async ({ page }) => {
  // Why: S6 — a shared link needs a clear title and preview text; a missing favicon logs a console error.
  const errors: string[] = []
  page.on('console', (m) => { if (m.type() === 'error' && !/fonts\.(googleapis|gstatic)\.com/.test(m.location().url)) errors.push(m.text()) })
  await page.goto('/')
  await expect(page).toHaveTitle(/Puerto Rico's export story/)
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /Puerto Rico exports/)
  await expect(page.locator('meta[property="og:title"]')).toHaveCount(1)
  const icon = await page.request.get('/favicon.svg')
  expect(icon.ok()).toBe(true)
  expect(errors).toEqual([])
})
