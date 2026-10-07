import { useState } from 'react'
import { line as d3line, scaleLinear } from 'd3'
import charts from '../content/charts.json'
import type { Pci, PrSeries, Product } from '../lib/types'
import ChartFrame from './ChartFrame'
import { ACCENT, INK } from './palette'
import { indexSeries } from './g8index'

const OPTIONS = ['3002', '3004']
const M = { top: 16, right: 110, bottom: 28, left: 44 }

/** G8 subset (chapter C7): Puerto Rico's foreign exports against world exports of one product, both indexed to 100 in the first Census year. */
export default function IndexedLines({ pci, series, products, loading, state }: { pci?: Pci; series?: PrSeries; products: Product[]; loading?: boolean; state: Record<string, unknown> }) {
  const [picked, setPicked] = useState<string | null>(null)
  const hs4 = picked ?? (typeof state.product === 'string' ? state.product : OPTIONS[0])
  const base = series?.[hs4]?.[0]?.year ?? 2010
  const pts = pci && series?.[hs4] && pci[hs4] ? indexSeries(series[hs4], pci[hs4], base) : []
  const name = (c: string) => products.find((p) => p.hs4 === c)?.name ?? c
  const table = pts.length ? { caption: `${charts.G8.indexTitle}: ${name(hs4)}`, columns: ['Year', 'Puerto Rico (index)', 'World (index)'], rows: pts.map((p) => [p.year, p.pr === null ? null : Math.round(p.pr), p.world === null ? null : Math.round(p.world)]) } : undefined
  const controls = (
    <div role="group" aria-label={charts.ui.product} style={{ display: 'flex', gap: 6 }}>
      {OPTIONS.map((c) => <button key={c} type="button" className="btn" aria-pressed={c === hs4} onClick={() => setPicked(c)}>{name(c)}</button>)}
    </div>
  )
  return (
    <ChartFrame id="G8" title={charts.G8.indexTitle} hasData={pts.length > 0} loading={loading} table={table} controls={controls}>
      {(w) => {
        const h = Math.max(260, Math.min(380, Math.round(w * 0.6)))
        const iw = w - M.left - M.right
        const ih = h - M.top - M.bottom
        const x = scaleLinear().domain([pts[0].year, pts[pts.length - 1].year]).range([0, iw])
        const ymax = Math.max(...pts.flatMap((p) => [p.pr ?? 0, p.world ?? 0]))
        const y = scaleLinear().domain([0, ymax * 1.05]).nice().range([ih, 0])
        const mk = (k: 'pr' | 'world') => d3line<(typeof pts)[number]>().defined((p) => p[k] !== null).x((p) => x(p.year)).y((p) => y(p[k] as number))(pts) ?? ''
        const last = (k: 'pr' | 'world') => [...pts].reverse().find((p) => p[k] !== null)!
        return (
          <svg width={w} height={h} role="presentation">
            <g transform={`translate(${M.left},${M.top})`}>
              {y.ticks(5).map((t) => <g key={t} className="axis" transform={`translate(0,${y(t)})`}><line x1={0} x2={iw} /><text x={-8} dy="0.32em" textAnchor="end">{t}</text></g>)}
              {pts.filter((_, i) => i % 3 === 0).map((p) => <text key={p.year} className="axis" x={x(p.year)} y={ih + 18} textAnchor="middle">{p.year}</text>)}
              <line x1={0} x2={iw} y1={y(100)} y2={y(100)} stroke={INK} strokeDasharray="3 3" opacity={0.4} />
              <path d={mk('world')} fill="none" stroke="#64748b" strokeWidth={2.5} strokeDasharray="6 3" />
              <path d={mk('pr')} fill="none" stroke={ACCENT} strokeWidth={3} />
              <text x={x(last('pr').year) + 6} y={y(last('pr').pr as number)} dy="0.32em" fontSize={12} fontWeight={700} fill={ACCENT}>{charts.G8.indexPr}</text>
              <text x={x(last('world').year) + 6} y={y(last('world').world as number)} dy="0.32em" fontSize={12} fontWeight={700}>{charts.G8.indexWorld}</text>
            </g>
          </svg>
        )
      }}
    </ChartFrame>
  )
}
