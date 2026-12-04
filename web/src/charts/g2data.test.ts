import { describe, expect, it } from 'vitest'
import { stackSectors } from './g2data'

const rows = [
  { year: 2010, sector: 'A', value_usd: 30 }, { year: 2010, sector: 'B', value_usd: 70 },
  { year: 2011, sector: 'A', value_usd: 60 }, { year: 2011, sector: 'B', value_usd: 40 },
]

describe('stackSectors', () => {
  it('stacks to the yearly total, so the chart agrees with every other total', () => {
    // Why: the sector chart must add up to the same export total as the rest of the site.
    const s = stackSectors(rows, 'absolute')
    expect(s.layers[s.keys[s.keys.length - 1]].map((l) => l[1])).toEqual([100, 100])
  })
  it('share view normalises each year to 1, whatever the total', () => {
    // Why: the share view answers "how concentrated", independent of the dollar level.
    const s = stackSectors(rows, 'share')
    for (const k of s.keys) expect(s.layers[k][0][1]).toBeLessThanOrEqual(1 + 1e-9)
    expect(s.layers[s.keys[s.keys.length - 1]].map((l) => +l[1].toFixed(6))).toEqual([1, 1])
  })
  it('orders sectors by size, largest first', () => {
    // Why: the dominant sector (chemicals) must sit at the bottom as the reference.
    expect(stackSectors(rows, 'absolute').keys).toEqual(['B', 'A'])
  })
})
