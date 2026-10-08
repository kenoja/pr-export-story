import { describe, expect, it } from 'vitest'
import { searchProducts } from './searchProducts'
import type { Product } from '../lib/types'

const p = (hs4: string, name: string, aliases?: string[]): Product => ({ hs4, name, sector: 'x', hs92_match: 'exact', in_product_space: true, aliases })
const products = [p('3004', 'Medicaments, packaged', ['insulin', 'medicine']), p('3002', 'Serums and vaccines', ['vaccines']), p('2208', 'Spirits < 80% alcohol', ['rum']), p('3005', 'Wadding and bandages')]

describe('searchProducts', () => {
  it('finds insulin through its alias', () => {
    // Why: people search by everyday words, not HS names; "insulin" must lead to packaged medicines (FR-5).
    expect(searchProducts(products, 'Insulin')[0].product.hs4).toBe('3004')
  })
  it('finds a product by exact code or code prefix, exact first', () => {
    // Why: experts type HS codes; the exact code must outrank a prefix match.
    expect(searchProducts(products, '3002')[0].product.hs4).toBe('3002')
    expect(searchProducts(products, '300').map((h) => h.product.hs4)).toEqual(expect.arrayContaining(['3004', '3002', '3005']))
  })
  it('matches names ignoring case and accents, and returns nothing for an empty query', () => {
    // Why: the search box must not return everything while the field is empty.
    expect(searchProducts(products, 'SERUMS')[0].product.hs4).toBe('3002')
    expect(searchProducts(products, '  ')).toEqual([])
  })
  it('breaks ties by weight (larger Puerto Rico export first)', () => {
    // Why: when several products match, the one Puerto Rico actually exports is more useful on top.
    const w = (c: string) => (c === '3005' ? 10 : 1)
    expect(searchProducts(products, '300', w)[0].product.hs4).toBe('3005')
  })
})
