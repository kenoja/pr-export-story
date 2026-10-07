import { useState } from 'react'
import { scaleLinear } from 'd3'
import charts from '../content/charts.json'
import type { Destinations, PrSeries, Product } from '../lib/types'
import ChartFrame from './ChartFrame'
import { ACCENT } from './palette'
import { latestDestinationYear, productsWithDestinations } from './g7data'

export interface G7Props {
  destinations?: Destinations
  series?: PrSeries
  products?: Product[]
  loading?: boolean
  onProduct?: (hs4: string) => void
  state?: Record<string, unknown>
}

const usd = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : `$${Math.round(v / 1e6)}M`)

/** Top five foreign destinations of one product (Census). Product picker; the year comes from the chapter state (default: latest). */
export default function G7({ destinations, series, products = [], loading, onProduct, state = {} }: G7Props) {
  const list = destinations ? productsWithDestinations(destinations, series) : []
  const [picked, setPicked] = useState<string | null>(null)
  const hs4 = picked ?? (typeof state.product === 'string' ? state.product : list[0])
  const year = (typeof state.year === 'number' ? state.year : null) ?? (destinations && hs4 ? latestDestinationYear(destinations, hs4) : null)
  const rows = (destinations && hs4 && year ? destinations[hs4]?.[String(year)] ?? [] : []).slice(0, 5)
  const name = (c: string) => products.find((p) => p.hs4 === c)?.name ?? c
  const table = rows.length ? { caption: `${charts.G7.title}: ${name(hs4)}, ${year}`, columns: ['Country', 'Exports (USD)'], rows: rows.map((r) => [r.country, r.value_usd]) } : undefined
  const controls = list.length > 0 && (
    <label className="slider">
      <span>{charts.ui.product}</span>
      <select value={hs4} onChange={(e) => setPicked(e.target.value)} aria-label={charts.ui.product}>
        {list.map((c) => <option key={c} value={c}>{name(c)} ({c})</option>)}
      </select>
    </label>
  )
  return (
    <ChartFrame id="G7" hasData={rows.length > 0} loading={loading} reason={destinations && hs4 && rows.length === 0 ? charts.G7.empty : undefined} table={table} controls={controls || undefined}>
      {(w) => {
        const labelW = Math.min(150, w * 0.35)
        const x = scaleLinear().domain([0, rows[0].value_usd]).range([0, w - labelW - 70])
        return (
          <div>
            <p className="chart__hint" style={{ margin: '0 0 0.4rem' }}>
              <strong>{name(hs4)}</strong>, {year}. {charts.G7.hint}
              {onProduct && <> <button type="button" className="linklike" onClick={() => onProduct(hs4)}>Explore this product →</button></>}
            </p>
            <svg width={w} height={rows.length * 34 + 6} role="presentation">
              {rows.map((r, i) => (
                <g key={r.country} transform={`translate(0,${i * 34 + 4})`}>
                  <text x={labelW - 8} y={14} textAnchor="end" fontSize={12}>{r.country}</text>
                  <rect x={labelW} y={2} width={Math.max(2, x(r.value_usd))} height={22} fill={ACCENT} rx={2} />
                  <text x={labelW + x(r.value_usd) + 6} y={17} fontSize={12}>{usd(r.value_usd)}</text>
                </g>
              ))}
            </svg>
          </div>
        )
      }}
    </ChartFrame>
  )
}
