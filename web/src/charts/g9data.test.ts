import { describe, expect, it } from 'vitest'
import { latestRcaYear, neighbourMap, prNodes } from './g9data'

describe('g9data', () => {
  it('treats edges as undirected neighbours', () => {
    // Why: the Atlas lists each link once or twice; a product's neighbours must not depend on the direction.
    const m = neighbourMap([['a', 'b'], ['c', 'a']])
    expect([...m.get('a')!].sort()).toEqual(['b', 'c'])
    expect([...m.get('b')!]).toEqual(['a'])
  })
  it('keeps only products above the minimum and finds the latest year with RCA', () => {
    // Why: tiny shipments must not be drawn as export products; RCA ends a year before the Census data.
    const series = { a: [{ year: 2024, value_usd: 1e6, rca: 2 }, { year: 2025, value_usd: 1e6, rca: null }], b: [{ year: 2024, value_usd: 5, rca: 3 }] }
    expect([...prNodes(series, 2024).keys()]).toEqual(['a'])
    expect(latestRcaYear(series)).toBe(2024)
  })
})
