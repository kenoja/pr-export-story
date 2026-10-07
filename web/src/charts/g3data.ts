import { forceCollide, forceSimulation, forceX, forceY, scaleLog, scaleSqrt } from 'd3'
import type { Product, TrajectoryRow } from '../lib/types'

export interface Dot extends TrajectoryRow {
  name: string
  peak: number
  x: number
  y: number
  r: number
}

interface SimNode extends Dot { vx?: number; vy?: number }

/** Beeswarm layout: x = highest yearly value (log), dots are pushed apart vertically. Deterministic (fixed ticks, seeded start). */
export function layoutDots(rows: TrajectoryRow[], products: Product[], width: number, height: number): Dot[] {
  const names = new Map(products.map((p) => [p.hs4, p.name]))
  const peaks = rows.map((r) => Math.max(r.start_value, r.end_value, 1))
  const x = scaleLog().domain([1e5, Math.max(...peaks, 1e6)]).range([30, width - 30]).clamp(true)
  const r = scaleSqrt().domain([1e5, Math.max(...peaks, 1e6)]).range([2.5, Math.min(26, width / 18)])
  const nodes: SimNode[] = rows.map((row, i) => {
    const peak = Math.max(row.start_value, row.end_value, 1)
    return { ...row, name: names.get(row.hs4) ?? row.hs4, peak, x: x(peak), y: height / 2 + ((i * 37) % 11) - 5, r: r(peak) }
  })
  const sim = forceSimulation(nodes)
    .force('x', forceX<SimNode>((d) => x(d.peak)).strength(1))
    .force('y', forceY<SimNode>(height / 2).strength(0.04))
    .force('c', forceCollide<SimNode>((d) => d.r + 0.8))
    .stop()
  for (let i = 0; i < 220; i++) sim.tick()
  for (const n of nodes) n.y = Math.max(n.r, Math.min(height - n.r, n.y))
  return nodes
}

export function xScale(rows: TrajectoryRow[], width: number) {
  const peaks = rows.map((r) => Math.max(r.start_value, r.end_value, 1))
  return scaleLog().domain([1e5, Math.max(...peaks, 1e6)]).range([30, width - 30]).clamp(true)
}
