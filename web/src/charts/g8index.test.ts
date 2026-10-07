import { describe, expect, it } from 'vitest'
import { indexSeries } from './g8index'

describe('indexSeries', () => {
  it('sets both lines to 100 in the base year and leaves gaps as null', () => {
    // Why: the vaccine chapter compares growth, not size; the Atlas ends a year before the Census, so the world line must stop, not be extended.
    const pr = [{ year: 2010, value_usd: 10, rca: null }, { year: 2011, value_usd: 30, rca: null }, { year: 2012, value_usd: 50, rca: null }]
    const world = [{ year: 2010, pci: 0, rank: 1, n: 1, world_usd: 200 }, { year: 2011, pci: 0, rank: 1, n: 1, world_usd: 400 }]
    const r = indexSeries(pr, world, 2010)
    expect(r[0]).toEqual({ year: 2010, pr: 100, world: 100 })
    expect(r[1]).toEqual({ year: 2011, pr: 300, world: 200 })
    expect(r[2]).toEqual({ year: 2012, pr: 500, world: null })
  })
})
