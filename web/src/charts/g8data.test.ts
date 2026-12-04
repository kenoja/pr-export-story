import { describe, expect, it } from 'vitest'
import { g8Points, g8Year } from './g8data'

const products = [
  { hs4: 'a', name: 'A', sector: 'S', hs92_match: 'exact' as const, in_product_space: true },
  { hs4: 'b', name: 'B', sector: 'S', hs92_match: 'exact' as const, in_product_space: true },
  { hs4: 'c', name: 'C', sector: 'S', hs92_match: 'none' as const, in_product_space: false },
]
const pci = { a: [{ year: 2024, pci: 1, rank: 5, n: 10, world_usd: 9 }], b: [{ year: 2024, pci: 0, rank: 9, n: 10, world_usd: 9 }] }
const series = {
  a: [{ year: 2024, value_usd: 1e6, rca: null }, { year: 2025, value_usd: 2e6, rca: null }],
  b: [{ year: 2024, value_usd: 10, rca: null }, { year: 2025, value_usd: 5, rca: null }],
  c: [{ year: 2024, value_usd: 1e9, rca: null }, { year: 2025, value_usd: 1e9, rca: null }],
}

describe('g8', () => {
  it('uses the latest year that has both PCI and PR export values', () => {
    // Why: PCI (Atlas) ends a year before the Census data; mixing years would misplace products.
    expect(g8Year(pci, series)).toBe(2024)
  })
  it('keeps only products with a PCI and exports above the minimum', () => {
    // Why: noise below $100k and products without a complexity score must not appear as data points.
    expect(g8Points(pci, series, products, 2024).map((p) => p.hs4)).toEqual(['a'])
  })
})
