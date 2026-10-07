import { describe, expect, it } from 'vitest'
import { latestDestinationYear, productsWithDestinations } from './g7data'

const dest = { a: { '2024': [], '2025': [] }, b: { '2025': [] }, c: {} }
const series = { a: [{ year: 2025, value_usd: 5, rca: null }], b: [{ year: 2025, value_usd: 9, rca: null }], c: [{ year: 2025, value_usd: 99, rca: null }] }

describe('g7data', () => {
  it('lists products by latest value, so the default is the biggest product', () => {
    // Why: the default product of the destinations chart should be the one that matters most.
    expect(productsWithDestinations(dest, series, 2)).toEqual(['c', 'b'])
  })
  it('finds the latest year with destination detail, or null', () => {
    // Why: asking for a year with no data must show the empty state, not a wrong year.
    expect(latestDestinationYear(dest, 'a')).toBe(2025)
    expect(latestDestinationYear(dest, 'c')).toBeNull()
  })
})
