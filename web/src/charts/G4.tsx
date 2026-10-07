import { useMemo, useState } from 'react'
import { line as d3line, scaleLinear, scaleSymlog } from 'd3'
import charts from '../content/charts.json'
import type { PrSeries, Product, TrajectoryRow } from '../lib/types'
import ChartFrame from './ChartFrame'
import { INK, MUTED, SECTOR_COLORS } from './palette'
import Tooltip from './Tooltip'
import { g4Lines } from './g4data'

export interface G4Props {
  series?: PrSeries
  trajectories?: TrajectoryRow[]
  products?: Product[]
  onProduct?: (hs4: string) => void
  state?: Record<string, unknown>
}

const usd = (v: number) => (v >= 1e9 ? `$${v / 1e9}B` : v >= 1e6 ? `$${v / 1e6}M` : '$0')
const GHOST = '#b45309'

/** Ghost lines: the biggest products by year, and what used to be (disappeared products continue as faded dashed lines). */
export default function G4({ series, trajectories, products = [], onProduct, state = {} }: G4Props) {
  const top = typeof state.top === 'number' ? state.top : 15
  const [active, setActive] = useState<string | null>(null)
  const lines = useMemo(() => (series && trajectories ? g4Lines(series, trajectories, top, 5) : []), [series, trajectories, top])
  const name = (hs4: string) => products.find((p) => p.hs4 === hs4)?.name ?? hs4
  const years = lines[0]?.solid.map((p) => p.year) ?? []
  const table = lines.length ? {
    caption: `${charts.G4.title}, US dollars`,
    columns: ['Year', ...lines.map((l) => name(l.hs4))],
    rows: series ? years.map((y) => [y, ...lines.map((l) => series[l.hs4].find((p) => p.year === y)?.value_usd ?? null)]) : [],
  } : undefined
  return (
    <ChartFrame id="G4" hasData={lines.length > 0} table={table}>
      {(w) => {
        const narrow = w < 520
        const M = { top: 12, right: narrow ? 8 : 150, bottom: 28, left: 52 }
        const h = Math.max(280, Math.min(440, Math.round(w * 0.62)))
        const iw = w - M.left - M.right
        const ih = h - M.top - M.bottom
        const allYears = series ? Object.values(series)[0].map((p) => p.year) : []
        const x = scaleLinear().domain([allYears[0], allYears[allYears.length - 1]]).range([0, iw])
        const ymax = Math.max(...lines.map((l) => l.peak))
        const y = scaleSymlog().constant(1e7).domain([0, ymax]).range([ih, 0])
        const gen = d3line<{ year: number; value: number }>().x((p) => x(p.year)).y((p) => y(p.value))
        const ticks = [0, 1e7, 1e8, 1e9, 1e10].filter((t) => t <= ymax * 1.05)
        // direct labels at the right end, nudged apart
        const labels = lines.map((l) => ({ l, y: y((l.ghostTail.at(-1) ?? l.solid.at(-1)!).value) })).sort((a, b) => a.y - b.y)
        for (let i = 1; i < labels.length; i++) if (labels[i].y - labels[i - 1].y < 12) labels[i].y = labels[i - 1].y + 12
        const color = (i: number) => SECTOR_COLORS[i % SECTOR_COLORS.length]
        const hov = active ? lines.find((l) => l.hs4 === active) : null
        return (
          <div style={{ position: 'relative' }}>
            <svg width={w} height={h} role="presentation">
              <g transform={`translate(${M.left},${M.top})`}>
                {ticks.map((t) => (
                  <g key={t} className="axis" transform={`translate(0,${y(t)})`}><line x1={0} x2={iw} /><text x={-8} dy="0.32em" textAnchor="end">{usd(t)}</text></g>
                ))}
                {allYears.filter((_, i) => i % 3 === 0 || i === allYears.length - 1).map((yr) => (
                  <text key={yr} className="axis" x={x(yr)} y={ih + 18} textAnchor="middle">{yr}</text>
                ))}
                {lines.map((l, i) => {
                  const dim = active !== null && active !== l.hs4
                  const c = l.ghost ? GHOST : color(i)
                  return (
                    <g key={l.hs4} opacity={dim ? 0.15 : 1} style={{ cursor: 'pointer' }} tabIndex={0} role="button" aria-label={`${name(l.hs4)}${l.ghost ? ' (disappeared)' : ''}`}
                      onMouseEnter={() => setActive(l.hs4)} onMouseLeave={() => setActive(null)} onFocus={() => setActive(l.hs4)} onBlur={() => setActive(null)}
                      onClick={() => onProduct?.(l.hs4)} onKeyDown={(e) => { if (e.key === 'Enter') onProduct?.(l.hs4) }}>
                      <path d={gen(l.solid) ?? ''} fill="none" stroke={c} strokeWidth={active === l.hs4 ? 3.5 : 2} />
                      {l.ghostTail.length > 0 && <path d={gen(l.ghostTail) ?? ''} fill="none" stroke={c} strokeWidth={2} strokeDasharray="4 4" opacity={0.5} />}
                      <path d={gen(l.solid) ?? ''} fill="none" stroke="transparent" strokeWidth={12} />
                    </g>
                  )
                })}
                {!narrow && labels.map(({ l, y: ly }) => (
                  <text key={l.hs4} x={iw + 6} y={ly} dy="0.32em" fontSize={11} fill={l.ghost ? GHOST : INK} opacity={active && active !== l.hs4 ? 0.2 : 1}>
                    {name(l.hs4).length > 22 ? name(l.hs4).slice(0, 21) + '…' : name(l.hs4)}
                  </text>
                ))}
                <text className="axis" x={0} y={-2} fill={MUTED} fontSize={10}>{''}</text>
              </g>
            </svg>
            <p className="chart__hint">{charts.G3.hint}. Dashed orange lines: products that disappeared.</p>
            {hov && <Tooltip x={M.left + iw / 2} y={M.top + 8}>{name(hov.hs4)}{hov.ghost ? ` (${charts.G3.disappeared})` : ''}: peak {usd(Math.round(hov.peak / 1e6) * 1e6)}</Tooltip>}
          </div>
        )
      }}
    </ChartFrame>
  )
}
