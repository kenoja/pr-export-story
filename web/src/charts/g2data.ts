import type { SectorRow } from '../lib/types'

export interface Stacked {
  years: number[]
  keys: string[] // largest sector (over all years) first
  /** per key: [y0, y1] for each year, in dollars or in shares (0-1) */
  layers: Record<string, [number, number][]>
  totals: number[]
  values: Record<string, number[]>
}

/** Stack sector values per year. view 'share' normalises each year to 1. Sectors are ordered by total value, largest at the bottom. */
export function stackSectors(rows: SectorRow[], view: 'absolute' | 'share'): Stacked {
  const years = [...new Set(rows.map((r) => r.year))].sort((a, b) => a - b)
  const sumBy: Record<string, number> = {}
  for (const r of rows) sumBy[r.sector] = (sumBy[r.sector] ?? 0) + r.value_usd
  const keys = Object.keys(sumBy).sort((a, b) => sumBy[b] - sumBy[a])
  const values: Record<string, number[]> = Object.fromEntries(keys.map((k) => [k, years.map(() => 0)]))
  for (const r of rows) values[r.sector][years.indexOf(r.year)] += r.value_usd
  const totals = years.map((_, i) => keys.reduce((s, k) => s + values[k][i], 0))
  const layers: Record<string, [number, number][]> = {}
  const base = years.map(() => 0)
  for (const k of keys) {
    layers[k] = years.map((_, i) => {
      const v = view === 'share' ? (totals[i] ? values[k][i] / totals[i] : 0) : values[k][i]
      const y0 = base[i]
      base[i] += v
      return [y0, base[i]]
    })
  }
  return { years, keys, layers, totals, values }
}
