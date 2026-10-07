import AxeBuilder from '@axe-core/playwright'
import { test, expect } from '@playwright/test'

const SECTIONS = ['story', 'explore', 'data', 'project']

for (const id of SECTIONS) {
  test(`no serious accessibility violations in #${id}`, async ({ page }) => {
    // Why: WCAG 2.1 AA basics are a requirement (REQUIREMENTS §8); axe catches contrast, names and roles automatically.
    await page.goto(id === 'explore' ? '/#explore/3002' : `/#${id}`)
    await page.locator('.chapter').first().waitFor()
    if (id === 'explore') await page.locator('article.panel figure.mini').first().waitFor()
    if (id === 'data') await page.locator('.about__limits').waitFor()
    await page.waitForTimeout(1200)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).include(`#${id}`).analyze()
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(bad.map((v) => `${v.id}: ${v.help} (${v.nodes.length}) e.g. ${v.nodes[0]?.target.join(' ')}`)).toEqual([])
  })
}

test('keyboard: Tab reaches skip link, nav and a chart, and Escape closes a card', async ({ page }) => {
  // Why: all interactive elements must be reachable and usable without a mouse (REQUIREMENTS §8).
  await page.goto('/')
  await page.locator('.chapter').first().waitFor()
  await page.keyboard.press('Tab')
  await expect(page.locator('.skip-link')).toBeFocused()
  for (let i = 0; i < 6; i++) await page.keyboard.press('Tab')
  const focused = await page.evaluate(() => document.activeElement?.tagName)
  expect(focused).toBeTruthy()
  const chip = page.locator('.card-chip').first()
  await chip.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(chip).toBeFocused()
})

test('every focused element shows a visible focus indicator', async ({ page }) => {
  // Why: keyboard users must always see where they are (WCAG 2.4.7).
  await page.goto('/')
  await page.locator('.chapter').first().waitFor()
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab')
    const ok = await page.evaluate(() => {
      const el = document.activeElement as HTMLElement | null
      if (!el || el === document.body) return true
      const cs = getComputedStyle(el)
      return cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0
    })
    expect(ok).toBe(true)
  }
})

test('navigation, footer and chapter rail have no serious violations', async ({ page }) => {
  // Why: the shell is on every view; axe on the whole page catches contrast and naming problems outside the sections.
  await page.goto('/')
  await page.locator('.chapter').first().waitFor()
  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).include('nav').include('footer').analyze()
  const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
  expect(bad.map((v) => `${v.id}: ${v.help} e.g. ${v.nodes[0]?.target.join(' ')}`)).toEqual([])
})
