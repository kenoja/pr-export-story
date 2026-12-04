import { useMemo, useState } from 'react'
import { area as d3area, scaleLinear, stackOffsetNone } from 'd3'
import charts from '../content/charts.json'
import type { SectorRow } from '../lib/types'
import ChartFrame from './ChartFrame'
import { INK, sectorColorMap } from './palette'
import Tooltip from './Tooltip'
import { stackSectors } from './g2data'

export interface G2Props { sectors?: SectorRow[]; state?: Record<string, unknown> }

const M = { top: 16, right: 12, bottom: 28, left: 52 }

/** Foreign exports by sector (Census; sectors from the Atlas). Dollars or share, set by the chapter state; click a legend item to isolate it. */
export default function G2({ sectors, state = {} }: G2Props) {
  const view = state.view === 'share' ? 'share' : 'absolute'
  const highlight = state.highlight as string | undefined
  const [isolated, setIsolated] = useState<string | null>(null)
  const [hover, setHover] = useState<number | null>(null)
  const st = useMemo(() => (sectors?.length ? stackSectors(sectors, view) : null), [sectors, view])
  const colors = useMemo(() => sectorColorMap(sectors?.map((s) => s.sector) ?? []), [sectors])
  const focusKey = isolated ?? highlight ?? null
  const table = st && {
    caption: `${charts.G2.title}, US dollars`,
    columns: ['Year', ...st.keys],
    rows: st.years.map((y, i) => [y, ...st.keys.map((k) => Math.round(st.values[k][i]))]),
  }
  void stackOffsetNone
  return (
    <ChartFrame id="G2" hasData={!!st} table={table ?? undefined}>
      {(w) => {
        if (!st) return null
        const h = Math.max(240, Math.min(380, Math.round(w * 0.55)))
        const iw = w - M.left - M.right
        const ih = h - M.top - M.bottom
        const x = scaleLinear().domain([st.years[0], st.years[st.years.length - 1]]).range([0, iw])
        const top = view === 'share' ? 1 : Math.max(...st.totals)
        const y = scaleLinear().domain([0, top]).nice().range([ih, 0])
        const gen = d3area<[number, number]>().x((_, i) => x(st.years[i])).y0((d) => y(d[0])).y1((d) => y(d[1]))
        const fmt = (v: number) => (view === 'share' ? `${Math.round(v * 100)}%` : `$${v / 1e9}B`)
        const hy = hover === null ? null : st.years[hover]
        return (
          <div style={{ position: 'relative' }}>
            <svg width={w} height={h} role="presentation"
              onMouseMove={(e) => {
                const r = e.currentTarget.getBoundingClientRect()
                const v = x.invert(e.clientX - r.left - M.left)
                setHover(Math.min(st.years.length - 1, Math.max(0, Math.round(v - st.years[0]))))
              }}
              onMouseLeave={() => setHover(null)}>
              <g transform={`translate(${M.left},${M.top})`}>
                {y.ticks(5).map((t) => (
                  <g key={t} className="axis" transform={`translate(0,${y(t)})`}><line x1={0} x2={iw} /><text x={-8} dy="0.32em" textAnchor="end">{fmt(t)}</text></g>
                ))}
                {st.years.filter((_, i) => i % 3 === 0 || i === st.years.length - 1).map((yr) => (
                  <text key={yr} className="axis" x={x(yr)} y={ih + 18} textAnchor="middle">{yr}</text>
                ))}
                {[...st.keys].reverse().map((k) => (
                  <path key={k} d={gen(st.layers[k]) ?? ''} fill={colors[k]} opacity={focusKey && focusKey !== k ? 0.15 : 0.9} stroke="#fff" strokeWidth={0.5} />
                ))}
                {hy !== null && <line x1={x(hy)} x2={x(hy)} y1={0} y2={ih} stroke={INK} opacity={0.5} />}
              </g>
            </svg>
            <ul className="legend" aria-label={charts.G2.title}>
              {st.keys.map((k) => (
                <li key={k}>
                  <button type="button" aria-pressed={isolated === k} onClick={() => setIsolated((c) => (c === k ? null : k))}>
                    <span className="legend__sw" style={{ background: colors[k] }} />{k}
                  </button>
                </li>
              ))}
            </ul>
            {hover !== null && hy !== null && (
              <Tooltip x={M.left + x(hy)} y={M.top + 10}>
                <strong>{hy}</strong>
                {st.keys.slice(0, 4).map((k) => <span key={k}><br />{k}: {view === 'share' ? fmt(st.layers[k][hover][1] - st.layers[k][hover][0]) : `$${(st.values[k][hover] / 1e9).toFixed(1)}B`}</span>)}
              </Tooltip>
            )}
          </div>
        )
      }}
    </ChartFrame>
  )
}
