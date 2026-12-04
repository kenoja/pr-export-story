import { describe, expect, it } from 'vitest'
import { eventX, g1Points, nearest } from './g1data'
import * as fx from './fixtures'
import type { StoryEvent, Totals } from '../lib/types'

const t: Totals = {
  ...fx.totals,
  iepr: [
    { year: 2002, exports_usd: 1, imports_usd: 1, months: 6 },
    { year: 2003, exports_usd: 5, imports_usd: 1, months: 12 },
    { year: 2026, exports_usd: 3, imports_usd: 1, months: 7 },
  ],
  iepr_monthly: ['2017-08', '2017-09', '2017-10', '2019-01'].map((m) => ({ month: m, exports_usd: 1, imports_usd: 1 })),
}

describe('g1Points', () => {
  it('drops the half-year at the start and flags the latest partial year', () => {
    // Why: a 6-month 2002 would look like a collapse; the partial latest year must never look like a full year.
    const p = g1Points(t, 'annual')
    expect(p.map((x) => x.label)).toEqual(['2003', '2026'])
    expect(p[1].partial).toBe(true)
  })
  it('filters months to the requested window', () => {
    // Why: chapters zoom to 2016-2019 or 2024-2026; the chart must honour the window.
    expect(g1Points(t, 'monthly', '2017-09', '2017-12').map((x) => x.label)).toEqual(['2017-09', '2017-10'])
  })
  it('places monthly events by month and ignores events with no month', () => {
    // Why: a marker on the wrong month would misdate the hurricane or the tariff.
    const e = { year: 2017, month: '2017-09' } as StoryEvent
    expect(eventX(e, 'monthly')).toBeCloseTo(2017 + 8 / 12)
    expect(eventX({ year: 1976 } as StoryEvent, 'monthly')).toBeNull()
    expect(eventX(e, 'annual')).toBe(2017)
    // Why: the 1996 repeal law bites in 2006 (month 2006-01); on the yearly chart it must sit where its effect starts.
    expect(eventX({ year: 1996, month: '2006-01' } as StoryEvent, 'annual')).toBe(2006)
  })
  it('finds the nearest point', () => {
    // Why: hover and keyboard navigation snap to the closest data point.
    const p = g1Points(t, 'monthly')
    expect(nearest(p, 2017.7)).toBe(1)
  })
})
