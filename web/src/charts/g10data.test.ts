import { describe, expect, it } from 'vitest'
import { complexityPercentile, g10Data } from './g10data'

describe('g10Data', () => {
  it('turns a rank into "more complex than X% of goods"', () => {
    // Why: the panel says "more complex than 95% of goods" instead of showing an unreadable raw PCI.
    expect(complexityPercentile(1, 1000)).toBe(100)
    expect(complexityPercentile(1000, 1000)).toBe(0)
    expect(complexityPercentile(65, 1242)).toBe(95)
  })
  it('leaves peer lines out when there is no peer data, instead of inventing them', () => {
    // Why: rule 1 — if a peer has no value for this product, nothing is drawn for it.
    const d = g10Data('3002', { '3002': [{ year: 2010, value_usd: 5, rca: 1.5 }] }, undefined, undefined, { IRL: { '3002': [{ year: 2010, value_usd: 1, rca: 2, share: 0.1 }] } })
    expect(Object.keys(d.rca).sort()).toEqual(['IRL', 'PR'])
    expect(d.pciPct).toEqual([])
    expect(d.indexed).toEqual([])
  })
})
