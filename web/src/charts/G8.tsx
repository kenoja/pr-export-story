import { useMemo, useState } from 'react'
import { scaleLinear, scaleLog, scaleSqrt, extent } from 'd3'
import charts from '../content/charts.json'
import { FOCUS } from '../config'
import type { Pci, PrSeries, Product } from '../lib/types'
import ChartFrame from './ChartFrame'
import { INK, sectorColorMap } from './palette'
import Tooltip from './Tooltip'
import { g8Points, g8Year } from './g8data'
import IndexedLines from './IndexedLines'

export interface G8Props {
  pci?: Pci
  series?: PrSeries
  products?: Product[]
  loading?: boolean
  onProduct?: (hs4: string) => void
  state?: Record<string, unknown>
}

const M = { top: 16, right: 16, bottom: 44, left: 62 }
const usd = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `$${Math.round(v / 1e6)}M` : `$${Math.round(v / 1e3)}K`)

/** Complexity scatter: PCI against Puerto Rico's foreign exports (log), sized by world trade, coloured by sector. */
export default function G8({ pci, series, products = [], loading, onProduct, state = {} }: G8Props) {
  const highlight = (state.highlight as string[] | undefined) ?? []
  const indexed = state.view === 'indexed'
  const [sector, setSector] = useState<string | null>(null)
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)
  const year = pci && series ? g8Year(pci, series) : 0
  const pts = useMemo(() => (pci && series && products.length ? g8Points(pci, series, products, year) : []), [pci, series, products, year])
  const colors = useMemo(() => sectorColorMap(products.map((p) => p.sector)), [products])
  const sectors = [...new Set(pts.map((p) => p.sector))].sort()
  const table = pts.length ? {
    caption: `${charts.G8.title}, ${year}`,
    columns: ['Product', 'Sector', 'PCI', `PCI rank (of ${pts[0].n})`, 'Puerto Rico exports (USD)', 'World exports (USD)'],
    rows: [...pts].sort((a, b) => b.value - a.value).map((p) => [`${p.name} (${p.hs4})`, p.sector, p.pci, p.rank, p.value, p.world]),
  } : undefined
  if (indexed) return <IndexedLines pci={pci} series={series} products={products} loading={loading} state={state} />
  return (
    <ChartFrame id="G8" hasData={pts.length > 0} loading={loading} table={table}>
      {(w) => {
        const h = Math.max(300, Math.min(460, Math.round(w * 0.72)))
        const iw = w - M.left - M.right
        const ih = h - M.top - M.bottom
        const [x0, x1] = extent(pts, (p) => p.pci) as [number, number]
        const x = scaleLinear().domain([x0 - 0.2, x1 + 0.2]).range([0, iw])
        const y = scaleLog().domain([1e5, Math.max(...pts.map((p) => p.value)) * 1.5]).range([ih, 0])
        const r = scaleSqrt().domain([0, Math.max(...pts.map((p) => p.world))]).range([3, w < 520 ? 14 : 22])
        const isFocus = (hs4: string) => FOCUS.includes(hs4)
        const active = (p: { hs4: string; sector: string }) => (sector ? p.sector === sector : highlight.length ? highlight.includes(p.hs4) : true)
        return (
          <div style={{ position: 'relative' }}>
            <svg width={w} height={h} role="presentation">
              <g transform={`translate(${M.left},${M.top})`}>
                {y.ticks(5).filter((t) => Number.isInteger(Math.log10(t))).map((t) => (
                  <g key={t} className="axis" transform={`translate(0,${y(t)})`}><line x1={0} x2={iw} /><text x={-8} dy="0.32em" textAnchor="end">{usd(t)}</text></g>
                ))}
                {x.ticks(6).map((t) => (
                  <g key={t} className="axis" transform={`translate(${x(t)},${ih})`}><line y2={5} /><text y={19} textAnchor="middle">{t}</text></g>
                ))}
                <line x1={x(0)} x2={x(0)} y1={0} y2={ih} stroke={INK} opacity={0.15} strokeDasharray="3 3" />
                <text className="axis" x={iw / 2} y={ih + 38} textAnchor="middle">{charts.G8.x}</text>
                <text className="axis" transform={`translate(${-M.left + 12},${ih / 2}) rotate(-90)`} textAnchor="middle">{charts.G8.y}</text>
                {[...pts].sort((a, b) => b.world - a.world).map((p) => {
                  const on = active(p)
                  const text = `${p.name} (${p.hs4}): PCI ${p.pci.toFixed(2)}, rank ${p.rank} of ${p.n}; PR exports ${usd(p.value)}`
                  return (
                    <circle key={p.hs4} cx={x(p.pci)} cy={y(p.value)} r={r(p.world)} fill={colors[p.sector]} fillOpacity={on ? 0.7 : 0.08} stroke={isFocus(p.hs4) && on ? INK : '#fff'} strokeWidth={isFocus(p.hs4) && on ? 2 : 0.6}
                      tabIndex={isFocus(p.hs4) ? 0 : undefined} role={isFocus(p.hs4) ? 'button' : undefined} aria-label={isFocus(p.hs4) ? text : undefined} style={{ cursor: 'pointer', transition: 'fill-opacity .4s' }}
                      onMouseEnter={() => setTip({ x: M.left + x(p.pci), y: M.top + y(p.value) - r(p.world), text })} onMouseLeave={() => setTip(null)}
                      onFocus={() => setTip({ x: M.left + x(p.pci), y: M.top + y(p.value) - r(p.world), text })} onBlur={() => setTip(null)}
                      onClick={() => onProduct?.(p.hs4)} onKeyDown={(e) => { if (e.key === 'Enter') onProduct?.(p.hs4) }} />
                  )
                })}
                {pts.filter((p) => isFocus(p.hs4) && active(p)).map((p) => (
                  <text key={p.hs4} x={x(p.pci) + (x(p.pci) > iw * 0.6 ? -(r(p.world) + 4) : r(p.world) + 4)} y={y(p.value)} dy="0.32em" textAnchor={x(p.pci) > iw * 0.6 ? 'end' : 'start'} fontSize={11} fontWeight={700} pointerEvents="none">{p.name.length > 20 ? p.name.slice(0, 19) + '…' : p.name}</text>
                ))}
              </g>
            </svg>
            <ul className="legend" aria-label="Sector">
              {sectors.map((s) => (
                <li key={s}><button type="button" aria-pressed={sector === s} onClick={() => setSector((c) => (c === s ? null : s))}><span className="legend__sw" style={{ background: colors[s] }} />{s}</button></li>
              ))}
            </ul>
            <p className="chart__hint">{year}. {charts.G3.hint}.</p>
            {tip && <Tooltip x={Math.min(Math.max(tip.x, 120), w - 120)} y={tip.y}>{tip.text}</Tooltip>}
          </div>
        )
      }}
    </ChartFrame>
  )
}
