import { test, expect } from '@playwright/test'
import { collectErrors } from './helpers'

test('About the data and About the project render with their sections', async ({ page }) => {
  // Why: FR-8 and FR-9 — the pages that explain definitions and limits must exist and show real content.
  const errors = collectErrors(page)
  await page.goto('/#data')
  const data = page.locator('#data')
  await expect(data.getByRole('heading', { name: 'About the data', level: 1 })).toBeVisible()
  for (const h of ['Sources', 'Two meanings of “exports”', 'Terms in plain language', 'Limits you should know about', 'Download the data']) {
    await expect(data.getByRole('heading', { name: h, exact: true })).toBeVisible()
  }
  expect(await data.locator('.about__limits li').count()).toBeGreaterThanOrEqual(10)
  await expect(data.getByText('{')).toHaveCount(0)
  await expect(data.locator('a[download]').first()).toHaveAttribute('href', /data\/facts\.json$/)
  const project = page.locator('#project')
  await expect(project.getByRole('heading', { name: 'Why this project' })).toBeVisible()
  await expect(project.getByText('prototype made for discussion')).toBeVisible()
  await data.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.screenshot({ path: '../docs/screenshots/about-data-desktop.png' })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.screenshot({ path: '../docs/screenshots/about-data-mobile.png' })
  await project.evaluate((el) => el.scrollIntoView({ block: 'start', behavior: 'instant' }))
  await page.screenshot({ path: '../docs/screenshots/about-project-mobile.png' })
  expect(errors).toEqual([])
})
