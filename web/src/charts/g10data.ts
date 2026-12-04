import type { Destinations, Pci, Peers, PrSeries } from '../lib/types'
import { indexSeries } from './g8index'
import type { IndexPoint } from './g8index'

export interface YV { year: number; value: number | null }

/** "More complex than X% of goods": 100 for rank 1 downwards to 0 for the last rank. */
export function complexityPercentile(rank: number, n: number): number {
  return n > 1 ? Math.round(((n - rank) / (n - 1)) * 100) : 100
}

export interface G10Data {
  exports: YV[]
  pciPct: (YV & { rank: number; n: number })[]
  indexed: IndexPoint[]
  rca: Record<string, YV[]> // 'PR' plus peer iso codes
  destYears: number[]
}

export const PEER_ORDER = ['IRL', 'CHE', 'SGP', 'USA', 'DOM'] as const

/** Everything the five small multiples need for one product. Missing data stays missing (empty arrays), never filled in. */
export function g10Data(hs4: string, series: PrSeries | undefined, pci: Pci | undefined, destinations: Destinations | undefined, peers: Peers | undefined): G10Data {
  const s = series?.[hs4] ?? []
  const p = pci?.[hs4] ?? []
  const rca: Record<string, YV[]> = {}
  if (s.some((r) => r.rca !== null)) rca.PR = s.map((r) => ({ year: r.year, value: r.rca }))
  for (const iso of PEER_ORDER) {
    const rows = peers?.[iso]?.[hs4]
    if (rows?.length) rca[iso] = rows.map((r) => ({ year: r.year, value: r.rca }))
  }
  return {
    exports: s.map((r) => ({ year: r.year, value: r.value_usd })),
    pciPct: p.map((r) => ({ year: r.year, value: complexityPercentile(r.rank, r.n), rank: r.rank, n: r.n })),
    indexed: s.length && p.length ? indexSeries(s, p, s[0].year) : [],
    rca,
    destYears: Object.keys(destinations?.[hs4] ?? {}).map(Number).sort((a, b) => a - b),
  }
}
