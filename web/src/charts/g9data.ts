import { MIN_VALUE } from '../config'
import type { PrSeries } from '../lib/types'

/** Undirected neighbour lookup from the Product Space edge list. */
export function neighbourMap(edges: [string, string][]): Map<string, Set<string>> {
  const m = new Map<string, Set<string>>()
  const add = (a: string, b: string) => { if (!m.has(a)) m.set(a, new Set()); m.get(a)!.add(b) }
  for (const [a, b] of edges) { add(a, b); add(b, a) }
  return m
}

export interface PrNode { hs4: string; value: number; rca: number | null }

/** Products Puerto Rico exports above the minimum in `year`, with RCA (null when Atlas has no world data for that year). */
export function prNodes(series: PrSeries, year: number): Map<string, PrNode> {
  const out = new Map<string, PrNode>()
  for (const [hs4, rows] of Object.entries(series)) {
    const r = rows.find((x) => x.year === year)
    if (r && r.value_usd >= MIN_VALUE) out.set(hs4, { hs4, value: r.value_usd, rca: r.rca })
  }
  return out
}

/** Latest year in which at least one product has an RCA (Atlas world data ends a year before Census). */
export function latestRcaYear(series: PrSeries): number {
  let best = 0
  for (const rows of Object.values(series)) for (const r of rows) if (r.rca !== null && r.year > best) best = r.year
  return best
}
