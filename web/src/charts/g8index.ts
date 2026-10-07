import type { PciPoint, SeriesPoint } from '../lib/types'

export interface IndexPoint { year: number; pr: number | null; world: number | null }

/** Both series divided by their own value in `base` and multiplied by 100. Years missing in a series give null (never a made-up value). */
export function indexSeries(pr: SeriesPoint[], world: PciPoint[], base: number): IndexPoint[] {
  const p0 = pr.find((p) => p.year === base)?.value_usd
  const w0 = world.find((p) => p.year === base)?.world_usd
  const years = [...new Set([...pr.map((p) => p.year), ...world.map((p) => p.year)])].filter((y) => y >= base).sort((a, b) => a - b)
  return years.map((year) => {
    const pv = pr.find((p) => p.year === year)?.value_usd
    const wv = world.find((p) => p.year === year)?.world_usd
    return { year, pr: p0 && pv !== undefined ? (pv / p0) * 100 : null, world: w0 && wv !== undefined ? (wv / w0) * 100 : null }
  })
}
