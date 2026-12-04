import { MIN_VALUE } from '../config'
import type { PrSeries, TrajectoryRow } from '../lib/types'

export interface Line {
  hs4: string
  peak: number
  ghost: boolean // a product that disappeared: continues as a faded dashed line at its last value
  solid: { year: number; value: number }[]
  ghostTail: { year: number; value: number }[] // [] unless ghost
}

/** Top `top` products by peak value, plus the `ghosts` largest products that disappeared (they are small, so they would not appear otherwise). */
export function g4Lines(series: PrSeries, trajectories: TrajectoryRow[], top: number, ghosts: number): Line[] {
  const status = new Map(trajectories.map((t) => [t.hs4, t.status]))
  const peak = (hs4: string) => Math.max(...series[hs4].map((p) => p.value_usd))
  const ranked = Object.keys(series).sort((a, b) => peak(b) - peak(a))
  const chosen = ranked.slice(0, top)
  const ghostCodes = trajectories
    .filter((t) => t.status === 'disappeared' && series[t.hs4] && !chosen.includes(t.hs4))
    .sort((a, b) => b.start_value - a.start_value)
    .slice(0, ghosts)
    .map((t) => t.hs4)
  return [...chosen, ...ghostCodes].map((hs4) => {
    const pts = series[hs4].map((p) => ({ year: p.year, value: p.value_usd }))
    const ghost = status.get(hs4) === 'disappeared'
    if (!ghost) return { hs4, peak: peak(hs4), ghost, solid: pts, ghostTail: [] }
    const lastActive = [...pts].reverse().find((p) => p.value >= MIN_VALUE) ?? pts[0]
    const end = pts[pts.length - 1]
    return {
      hs4, peak: peak(hs4), ghost,
      solid: pts.filter((p) => p.year <= lastActive.year),
      ghostTail: lastActive.year < end.year ? [lastActive, { year: end.year, value: lastActive.value }] : [],
    }
  })
}
