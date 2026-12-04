import { describe, expect, it } from 'vitest'
import { layoutDots } from './g3data'
import type { TrajectoryRow } from '../lib/types'

const row = (hs4: string, a: number, b: number): TrajectoryRow => ({ hs4, start_value: a, end_value: b, status: 'grew', start_year: 2010, end_year: 2025 })

describe('layoutDots', () => {
  it('places bigger products further right and keeps every dot inside the frame', () => {
    // Why: position must carry the size of the product, and no dot may be clipped off the chart.
    const rows = [row('a', 1e5, 2e5), row('b', 1e8, 5e8), row('c', 1e6, 1e6)]
    const dots = layoutDots(rows, [], 600, 300)
    const by = Object.fromEntries(dots.map((d) => [d.hs4, d]))
    expect(by.b.x).toBeGreaterThan(by.c.x)
    expect(by.c.x).toBeGreaterThan(by.a.x)
    for (const d of dots) { expect(d.y).toBeGreaterThanOrEqual(d.r); expect(d.y).toBeLessThanOrEqual(300 - d.r) }
  })
  it('keeps overlapping dots apart (beeswarm) and is deterministic', () => {
    // Why: stacked dots would hide products; the layout must not change between renders.
    const rows = Array.from({ length: 40 }, (_, i) => row(`p${i}`, 1e6, 1.1e6))
    const a = layoutDots(rows, [], 600, 400)
    const b = layoutDots(rows, [], 600, 400)
    expect(a.map((d) => d.y)).toEqual(b.map((d) => d.y))
    expect(new Set(a.map((d) => Math.round(d.y))).size).toBeGreaterThan(10)
  })
})
