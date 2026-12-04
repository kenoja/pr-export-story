import { test, expect } from '@playwright/test'

test('the story renders before the explorer data is requested', async ({ page }) => {
  // Why: the story must not wait for the heavy explorer files (REQUIREMENTS §8: lazy-load the explorer data).
  const requested: string[] = []
  page.on('request', (r) => { if (r.url().includes('/data/')) requested.push(r.url().split('/data/')[1]) })
  const t0 = Date.now()
  await page.goto('/')
  await page.locator('.chapter').first().waitFor()
  const storyMs = Date.now() - t0
  const early = [...requested]
  expect(early).toEqual(expect.arrayContaining(['facts.json', 'totals.json']))
  for (const heavy of ['pci.json', 'destinations.json', 'peers.json', 'product_space.json']) expect(early, heavy).not.toContain(heavy)
  console.log(`story visible after ${storyMs} ms; requested early: ${early.join(', ')}`)
  expect(storyMs).toBeLessThan(2000)
  await page.waitForTimeout(2500)
  expect(requested).toEqual(expect.arrayContaining(['pci.json', 'destinations.json']))
})
