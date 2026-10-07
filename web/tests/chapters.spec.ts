import { test, expect } from '@playwright/test'
import { collectErrors } from './helpers'

/** Chapters whose graphics are built. Add an id when its task is done; each gets a desktop and a mobile screenshot. */
const BUILT = ['c0', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10', 'c11']

for (const id of BUILT) {
  for (const [name, size] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 375, height: 812 }]] as const) {
    test(`${id} renders its graphic and screenshots (${name})`, async ({ page }) => {
      // Why: each chapter must show a real chart (not the empty state) at both sizes; screenshots are inspected by the team.
      const errors = collectErrors(page)
      await page.setViewportSize(size)
      await page.goto('/')
      const chapter = page.locator(`section[data-chapter="${id}"]`)
      await chapter.waitFor()
      const steps = chapter.locator('.step')
      const n = await steps.count()
      for (let i = 0; i < n; i++) {
        await steps.nth(i).evaluate((el) => {
          const r = el.getBoundingClientRect()
          window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * 0.5, behavior: 'instant' })
        })
        await expect(chapter).toHaveAttribute('data-active-step', String(i))
        await expect(chapter.locator('.chart__area svg').first()).toBeVisible()
        await expect(chapter.getByText('Data not available yet')).toHaveCount(0)
        await page.waitForTimeout(700) // let transitions finish
        await page.screenshot({ path: `../docs/screenshots/${id}-${name}-step${i}.png` })
      }
      await page.screenshot({ path: `../docs/screenshots/${id}-${name}.png` })
      expect(errors).toEqual([])
    })
  }
}
