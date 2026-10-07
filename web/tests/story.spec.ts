import { test, expect } from '@playwright/test'
import { collectErrors } from './helpers'

test('scrolling through every step changes the active step, with no console errors', async ({ page }) => {
  // Why: scrollytelling is the core experience; each step must activate its graphic state (FR-1).
  const errors = collectErrors(page)
  await page.goto('/')
  await page.locator('.chapter').first().waitFor()
  const steps = page.locator('.step')
  const n = await steps.count()
  expect(n).toBeGreaterThanOrEqual(20)
  for (let i = 0; i < n; i++) {
    const step = steps.nth(i)
    const [chapter, idx] = await step.evaluate((el) => [(el as HTMLElement).dataset.chapter!, (el as HTMLElement).dataset.step!])
    await step.evaluate((el) => {
      const r = el.getBoundingClientRect()
      window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * 0.5, behavior: 'instant' })
    })
    await expect(page.locator(`section[data-chapter="${chapter}"]`)).toHaveAttribute('data-active-step', idx)
  }
  expect(errors).toEqual([])
})

test('event card opens from a chapter and closes with Escape', async ({ page }) => {
  // Why: FR-2 — every card must be reachable and closable by keyboard.
  const errors = collectErrors(page)
  await page.goto('/')
  await page.locator('.card-chip').first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('a[href^="http"]').first()).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toHaveCount(0)
  expect(errors).toEqual([])
})

test('timeline lists every event and opens its card', async ({ page }) => {
  // Why: FR-3 — the timeline must show all events, sorted, and be a way into the cards.
  await page.goto('/')
  const dots = page.locator('.timeline__dot')
  await dots.first().waitFor()
  expect(await dots.count()).toBe(24)
  await dots.nth(5).click()
  await expect(page.getByRole('dialog')).toBeVisible()
})
