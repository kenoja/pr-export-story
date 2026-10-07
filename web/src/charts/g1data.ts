import type { StoryEvent, Totals } from '../lib/types'

export interface G1Point {
  x: number // year (annual) or year + (month-1)/12 (monthly)
  label: string // "2016" or "2017-09"
  value: number // USD
  partial?: boolean // fewer than 12 months (annual mode only)
  months?: number
}

/** Annual: full years only, plus the latest partial year flagged. Monthly: months inside [start, end] (YYYY-MM). */
export function g1Points(totals: Totals, mode: 'annual' | 'monthly', start?: string, end?: string): G1Point[] {
  if (mode === 'annual') {
    const rows = totals.iepr
    const lastYear = Math.max(...rows.map((r) => r.year))
    return rows
      .filter((r) => r.months === 12 || (r.year === lastYear && r.months < 12))
      .map((r) => ({ x: r.year, label: String(r.year), value: r.exports_usd, partial: r.months < 12, months: r.months }))
  }
  return totals.iepr_monthly
    .filter((m) => (!start || m.month >= start) && (!end || m.month <= end))
    .map((m) => {
      const [y, mo] = m.month.split('-').map(Number)
      return { x: y + (mo - 1) / 12, label: m.month, value: m.exports_usd }
    })
}

/** Where an event sits on the x axis for the given mode, or null when it has no usable position. */
export function eventX(e: StoryEvent, mode: 'annual' | 'monthly'): number | null {
  if (mode === 'monthly') {
    if (!e.month) return null
    const [y, mo] = e.month.split('-').map(Number)
    return y + (mo - 1) / 12
  }
  return e.month ? Number(e.month.slice(0, 4)) : e.year
}

/** Index of the point whose x is nearest to `x`. */
export function nearest(points: G1Point[], x: number): number {
  let best = 0
  for (let i = 1; i < points.length; i++) if (Math.abs(points[i].x - x) < Math.abs(points[best].x - x)) best = i
  return best
}
