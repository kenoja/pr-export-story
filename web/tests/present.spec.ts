import { test, expect } from '@playwright/test'
import { collectErrors } from './helpers'

test('presentation mode steps through every step with the keyboard and Esc leaves it', async ({ page }) => {
  // Why: S1 — the team presents the story full-screen to the project lead; keys must be enough to drive it.
  const errors = collectErrors(page)
  await page.goto('/#present')
  const p = page.locator('.present')
  await expect(p).toHaveAttribute('data-present-step', '0')
  await expect(p.locator('.present__text')).toContainText('2025')
  await page.keyboard.press('ArrowRight')
  await expect(p).toHaveAttribute('data-present-step', '1')
  await page.keyboard.press('ArrowLeft')
  await expect(p).toHaveAttribute('data-present-step', '0')
  await page.keyboard.press('End')
  const last = Number(await p.getAttribute('data-present-step'))
  expect(last).toBeGreaterThan(25)
  await expect(p.locator('figure')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL(/#story$/)
  await expect(page.locator('.present')).toHaveCount(0)
  expect(errors).toEqual([])
})
