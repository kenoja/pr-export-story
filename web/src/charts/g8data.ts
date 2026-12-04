import { MIN_VALUE } from '../config'
import type { Pci, PrSeries, Product } from '../lib/types'

export interface G8Point { hs4: string; name: string; sector: string; pci: number; rank: number; n: number; value: number; world: number }

/** One point per product that Puerto Rico exported above the minimum in `year` and that has a PCI in that year. */
export function g8Points(pci: Pci, series: PrSeries, products: Product[], year: number): G8Point[] {
  const out: G8Point[] = []
  for (const p of products) {
    const v = series[p.hs4]?.find((s) => s.year === year)?.value_usd ?? 0
    const c = pci[p.hs4]?.find((s) => s.year === year)
    if (v >= MIN_VALUE && c) out.push({ hs4: p.hs4, name: p.name, sector: p.sector, pci: c.pci, rank: c.rank, n: c.n, value: v, world: c.world_usd })
  }
  return out
}

/** The latest year for which both PCI and Puerto Rico export values exist. */
export function g8Year(pci: Pci, series: PrSeries): number {
  const pciYears = new Set(Object.values(pci).flatMap((s) => s.map((p) => p.year)))
  const prYears = Object.values(series)[0]?.map((p) => p.year) ?? []
  return Math.max(...prYears.filter((y) => pciYears.has(y)))
}
