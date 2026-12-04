import type { Destinations, PrSeries } from '../lib/types'

/** Products that have destination detail, biggest latest-year value first. */
export function productsWithDestinations(destinations: Destinations, series: PrSeries | undefined, limit = 10): string[] {
  const last = (hs4: string) => {
    const s = series?.[hs4]
    return s ? s[s.length - 1].value_usd : 0
  }
  return Object.keys(destinations).sort((a, b) => last(b) - last(a)).slice(0, limit)
}

export function latestDestinationYear(destinations: Destinations, hs4: string): number | null {
  const ys = Object.keys(destinations[hs4] ?? {}).map(Number)
  return ys.length ? Math.max(...ys) : null
}
