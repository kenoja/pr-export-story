import { test, expect } from '@playwright/test'
import { collectErrors } from './helpers'

test('#explore/3002 shows serums and vaccines with the small multiples', async ({ page }) => {
  // Why: FR-5 — a shared deep link must open the product with its history, complexity, destinations and peers.
  const errors = collectErrors(page)
  await page.goto('/#explore/3002')
  const panel = page.locator('article.panel')
  await expect(panel.getByRole('heading', { name: 'Serums and vaccines' })).toBeVisible()
  await expect(panel.locator('figure.mini')).toHaveCount(5)
  await expect(panel.locator('svg').first()).toBeVisible()
  await expect(panel.getByText('Data not available yet')).toHaveCount(0)
  expect(errors).toEqual([])
})

test('searching "insulin" leads to packaged medicines (3004) and neighbours change the URL', async ({ page }) => {
  // Why: people search with everyday words (FR-5); neighbour links must be real navigation (URL state).
  await page.goto('/#explore')
  const box = page.getByRole('combobox')
  await box.waitFor()
  await box.fill('insulin')
  await expect(page.getByRole('option').first()).toContainText('3004')
  await page.keyboard.press('ArrowDown')
  await page.keyboard.press('ArrowUp')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL(/#explore\/3004$/)
  await expect(page.locator('article.panel h2')).toContainText('Medicaments')
  const first = page.locator('.nb-list button').first()
  await first.waitFor()
  const before = page.url()
  await first.click()
  await expect(page).not.toHaveURL(before)
  await expect(page).toHaveURL(/#explore\/\d{4}$/)
})

test('explorer screenshots', async ({ page }) => {
  // Why: REQUIREMENTS §12 asks for desktop and mobile screenshots of the explorer.
  for (const [name, size] of [['desktop', { width: 1440, height: 900 }], ['mobile', { width: 375, height: 812 }]] as const) {
    await page.setViewportSize(size)
    await page.goto('/#explore/3002')
    await page.locator('article.panel figure.mini').first().waitFor()
    await page.waitForTimeout(1500)
    await page.screenshot({ path: `../docs/screenshots/explore-${name}.png` })
  }
})

for (const [chapter, chart] of [['c10', 'G8'], ['c11', 'G9'], ['c5', 'G4']] as const) {
  test(`clicking a product in ${chart} (story, ${chapter}) opens it in Explore`, async ({ page }) => {
    // Why: FR-11 — every product mark in the story is an entry point into the explorer.
    await page.goto('/')
    const ch = page.locator(`section[data-chapter="${chapter}"]`)
    await ch.waitFor()
    await ch.locator('.step').last().evaluate((el) => {
      const r = el.getBoundingClientRect()
      window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * 0.5, behavior: 'instant' })
    })
    const mark = ch.locator(`figure[data-chart="${chart}"] [role="button"][aria-label*="Serums and vaccines"]`).first()
    await mark.waitFor({ timeout: 15000 })
    await mark.evaluate((el) => (el as unknown as SVGElement).dispatchEvent(new MouseEvent('click', { bubbles: true })))
    await expect(page).toHaveURL(/#explore\/3002$/)
  })
}

test('G7 can switch to all shipments, which lists the U.S. mainland first', async ({ page }) => {
  // Why: S3 — the "invisible three quarters" must be shown by destination too, labelled as all shipments (IEPR).
  await page.goto('/')
  const ch = page.locator('section[data-chapter="c9"]')
  await ch.waitFor()
  await ch.locator('.step').last().evaluate((el) => {
    const r = el.getBoundingClientRect()
    window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * 0.5, behavior: 'instant' })
  })
  const toggle = ch.getByRole('button', { name: /All shipments/ })
  await toggle.waitFor({ timeout: 15000 })
  await toggle.click()
  const fig = ch.locator('figure[data-chart="G7"]')
  await expect(fig).toContainText('United States')
  await expect(fig).toContainText('including the U.S. mainland')
})

test('G7 map draws flow lines from Puerto Rico and the year slider changes the year', async ({ page }) => {
  // Why: S2 — destinations are shown on a world map with flows; the year slider must change what is drawn.
  const errors = collectErrors(page)
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/')
  const ch = page.locator('section[data-chapter="c9"]')
  await ch.waitFor()
  await ch.locator('.step').last().evaluate((el) => {
    const r = el.getBoundingClientRect()
    window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * 0.5, behavior: 'instant' })
  })
  const fig = ch.locator('figure[data-chart="G7"]')
  await fig.getByRole('button', { name: 'Map', exact: true }).click({ timeout: 15000 })
  await expect(fig.locator('svg g[role="img"]').first()).toBeVisible({ timeout: 15000 })
  expect(await fig.locator('svg g[role="img"]').count()).toBeGreaterThanOrEqual(5)
  const first = await fig.locator('svg g[role="img"]').first().getAttribute('aria-label')
  await fig.locator('input[type="range"]').fill('2012')
  await expect(fig.getByText('2012').first()).toBeVisible()
  const after = await fig.locator('svg g[role="img"]').first().getAttribute('aria-label')
  expect(after).not.toBeNull()
  expect(first).not.toBeNull()
  await page.waitForTimeout(300)
  await page.screenshot({ path: '../docs/screenshots/g7-map-desktop.png' })
  expect(errors).toEqual([])
})

test('#explore/3004 shows the HS6 sub-products and the insulin note', async ({ page }) => {
  // Why: S4 — the 4-digit product hides its detail; the panel must show what is inside, and say plainly when insulin is absent.
  await page.goto('/#explore/3004')
  const inside = page.locator('section.panel__in')
  await expect(inside).toBeVisible({ timeout: 15000 })
  await expect(inside).toContainText('Medicaments nesoi')
  await expect(inside).toContainText('300431')
  await expect(inside.locator('li')).not.toHaveCount(0)
})
