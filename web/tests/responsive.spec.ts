import { test, expect } from '@playwright/test'

const overflow = (page: import('@playwright/test').Page) =>
  page.evaluate(() => ({ scrollWidth: document.documentElement.scrollWidth, clientWidth: document.documentElement.clientWidth }))

test.describe('375 px wide: no horizontal scroll', () => {
  test.use({ viewport: { width: 375, height: 812 } })

  test('story chapters, explorer and about pages fit the screen', async ({ page }) => {
    // Why: the audience is largely on phones (REQUIREMENTS §8); a sideways-scrolling page is unusable.
    await page.goto('/')
    await page.locator('.chapter').first().waitFor()
    const chapters = page.locator('.chapter')
    const n = await chapters.count()
    for (let i = 0; i < n; i++) {
      const steps = chapters.nth(i).locator('.step')
      for (let j = 0; j < (await steps.count()); j++) {
        await steps.nth(j).evaluate((el) => {
          const r = el.getBoundingClientRect()
          window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * 0.5, behavior: 'instant' })
        })
        await page.waitForTimeout(150)
        const o = await overflow(page)
        expect(o.scrollWidth, `chapter ${i} step ${j}`).toBeLessThanOrEqual(o.clientWidth)
      }
    }
    for (const hash of ['#explore/3002', '#data', '#project']) {
      await page.goto('/' + hash)
      await page.locator('.chapter').first().waitFor()
      await page.waitForTimeout(1500)
      const o = await overflow(page)
      expect(o.scrollWidth, hash).toBeLessThanOrEqual(o.clientWidth)
    }
  })

  test('nav links are all visible and tappable', async ({ page }) => {
    // Why: at phone width every section link must fit; one was cut off before the short labels were added.
    await page.goto('/')
    for (const name of ['Story', 'Explore', 'About the data', 'About the project']) {
      const box = await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).boundingBox()
      expect(box, name).not.toBeNull()
      expect(box!.x + box!.width, name).toBeLessThanOrEqual(375)
      expect(box!.x, name).toBeGreaterThanOrEqual(0)
    }
  })

  test('event card is a bottom sheet that fits the screen', async ({ page }) => {
    // Why: cards must be readable on a phone without covering the whole story.
    await page.goto('/')
    await page.locator('.chapter').first().waitFor()
    const chip = page.locator('.chapter .card-chip').first()
    await chip.scrollIntoViewIfNeeded()
    await chip.click({ timeout: 10000 })
    const box = await page.getByRole('dialog').boundingBox()
    expect(box!.width).toBeLessThanOrEqual(375)
    expect(box!.y + box!.height).toBeLessThanOrEqual(812 + 1)
    expect(box!.height).toBeLessThanOrEqual(812 * 0.75)
  })
})
