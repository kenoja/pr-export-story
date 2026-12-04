import { useMemo, useState } from 'react'
import charts from '../content/charts.json'
import type { Product, Trajectory, TrajectoryRow } from '../lib/types'
import ChartFrame from './ChartFrame'
import { INK, STATUS_COLOR } from './palette'
import Tooltip from './Tooltip'
import { layoutDots, xScale } from './g3data'

export interface G3Props {
  trajectories?: TrajectoryRow[]
  products?: Product[]
  onProduct?: (hs4: string) => void
  state?: Record<string, unknown>
}

const ORDER: Trajectory[] = ['grew', 'declined', 'disappeared', 'new', 'stable', 'transient']
const usd = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `$${Math.round(v / 1e6)}M` : `$${Math.round(v / 1e3)}K`)

/** Every product is a dot (Census foreign exports). Statuses are revealed step by step by the chapter state. */
export default function G3({ trajectories, products = [], onProduct, state = {} }: G3Props) {
  const reveal = (state.reveal as Trajectory[] | undefined) ?? ORDER
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)
  const rows = trajectories
  const table = rows && {
    caption: `${charts.G3.title}: first and last year, US dollars`,
    columns: ['Product', 'Status', `Value ${rows[0]?.start_year}`, `Value ${rows[0]?.end_year}`],
    rows: [...rows].sort((a, b) => b.end_value + b.start_value - a.end_value - a.start_value)
      .map((r) => [products.find((p) => p.hs4 === r.hs4)?.name ?? r.hs4, charts.G3[r.status], r.start_value, r.end_value]),
  }
  return (
    <ChartFrame id="G3" hasData={!!rows?.length} table={table}>
      {(w) => {
        const h = Math.max(260, Math.min(420, Math.round(w * 0.6)))
        return <Dots rows={rows!} products={products} w={w} h={h} reveal={reveal} onProduct={onProduct} tip={tip} setTip={setTip} />
      }}
    </ChartFrame>
  )
}

function Dots({ rows, products, w, h, reveal, onProduct, tip, setTip }: {
  rows: TrajectoryRow[]; products: Product[]; w: number; h: number; reveal: Trajectory[]; onProduct?: (hs4: string) => void
  tip: { x: number; y: number; text: string } | null; setTip: (t: { x: number; y: number; text: string } | null) => void
}) {
  const plotH = h - 34
  const dots = useMemo(() => layoutDots(rows, products, w, plotH), [rows, products, w, plotH])
  const x = useMemo(() => xScale(rows, w), [rows, w])
  const tickVals = [1e5, 1e6, 1e7, 1e8, 1e9].filter((t) => t <= x.domain()[1] * 1.01)
  const visible = (s: Trajectory) => reveal.includes(s)
  return (
    <div style={{ position: 'relative' }}>
      <svg width={w} height={h} role="presentation">
        <g>
          {[...dots].sort((a, b) => b.r - a.r).map((d) => {
            const on = visible(d.status)
            const text = `${d.name}: ${charts.G3[d.status]}. ${d.start_year}: ${usd(d.start_value)}, ${d.end_year}: ${usd(d.end_value)}`
            const focusable = on && d.peak >= 1e7
            return (
              <circle key={d.hs4} cx={d.x} cy={d.y} r={d.r}
                fill={STATUS_COLOR[d.status]} fillOpacity={on ? (d.status === 'disappeared' || d.status === 'transient' ? 0.55 : 0.85) : 0.05}
                stroke={d.status === 'disappeared' && on ? STATUS_COLOR.declined : on ? '#fff' : 'none'} strokeWidth={d.status === 'disappeared' ? 1 : 0.6} strokeDasharray={d.status === 'disappeared' ? '2 2' : undefined}
                style={{ cursor: on ? 'pointer' : 'default', transition: 'fill-opacity 0.5s' }}
                tabIndex={focusable ? 0 : undefined} role={focusable ? 'button' : undefined} aria-label={focusable ? text : undefined}
                onMouseEnter={() => on && setTip({ x: d.x, y: d.y - d.r, text })} onMouseLeave={() => setTip(null)}
                onFocus={() => setTip({ x: d.x, y: d.y - d.r, text })} onBlur={() => setTip(null)}
                onClick={() => on && onProduct?.(d.hs4)}
                onKeyDown={(e) => { if (e.key === 'Enter') onProduct?.(d.hs4) }} />
            )
          })}
        </g>
        <g transform={`translate(0,${plotH})`}>
          <line x1={20} x2={w - 20} stroke={INK} opacity={0.4} />
          {tickVals.map((t) => (
            <g key={t} className="axis" transform={`translate(${x(t)},0)`}><line y2={5} /><text y={19} textAnchor="middle">{usd(t)}</text></g>
          ))}
          <text className="axis" x={w / 2} y={32} textAnchor="middle">{charts.G3.axis}</text>
        </g>
      </svg>
      <ul className="legend" aria-label="Status">
        {ORDER.filter((s) => rows.some((r) => r.status === s)).map((s) => (
          <li key={s}><span className="legend__sw" style={{ background: STATUS_COLOR[s], opacity: visible(s) ? 1 : 0.25, outline: s === 'disappeared' ? '1px dashed #b45309' : undefined }} /> {charts.G3[s]}</li>
        ))}
      </ul>
      <p className="chart__hint">{charts.G3.hint}</p>
      {tip && <Tooltip x={Math.min(Math.max(tip.x, 80), w - 80)} y={tip.y}>{tip.text}</Tooltip>}
    </div>
  )
}
