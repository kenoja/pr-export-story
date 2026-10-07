import { useState } from 'react'
import { scaleLinear } from 'd3'
import charts from '../content/charts.json'
import type { Destination, Destinations, PrSeries, Product } from '../lib/types'
import ChartFrame from './ChartFrame'
import { ACCENT } from './palette'
import { latestDestinationYear, productsWithDestinations } from './g7data'
import G7Map from './G7Map'
import { useWorld } from './world'

export interface G7Props {
  destinations?: Destinations
  allDestinations?: Record<string, Destination[]>
  series?: PrSeries
  products?: Product[]
  loading?: boolean
  onProduct?: (hs4: string) => void
  state?: Record<string, unknown>
}

const usd = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : `$${Math.round(v / 1e6)}M`)

/** Top five foreign destinations of one product (Census). Product picker; the year comes from the chapter state (default: latest). */
export default function G7({ destinations, allDestinations, series, products = [], loading, onProduct, state = {} }: G7Props) {
  const [scope, setScope] = useState<'product' | 'all'>('product')
  const [view, setView] = useState<'bars' | 'map'>('bars')
  const [pickedYear, setPickedYear] = useState<number | null>(null)
  const world = useWorld(view === 'map')
  const list = destinations ? productsWithDestinations(destinations, series) : []
  const [picked, setPicked] = useState<string | null>(null)
  const hs4 = picked ?? (typeof state.product === 'string' ? state.product : list[0])
  const year = destinations && hs4 ? latestDestinationYear(destinations, hs4) : null
  const all = scope === 'all'
  const years = all ? Object.keys(allDestinations ?? {}).map(Number).sort((a, b) => a - b) : Object.keys(destinations?.[hs4] ?? {}).map(Number).sort((a, b) => a - b)
  const latestY = years.length ? years[years.length - 1] : null
  const chosen = pickedYear !== null && years.includes(pickedYear) ? pickedYear : null
  const stateYear = typeof state.year === 'number' && years.includes(state.year) ? state.year : null
  const shownYear = chosen ?? stateYear ?? latestY
  const allYear = shownYear
  const allRows = allDestinations && shownYear ? allDestinations[String(shownYear)] ?? [] : []
  const yearRows = all ? allRows : (destinations && hs4 && shownYear ? destinations[hs4]?.[String(shownYear)] ?? [] : [])
  const rows = view === 'map' ? yearRows.slice(0, 10) : yearRows.slice(0, all ? 6 : 5)
  void year
  const name = (c: string) => products.find((p) => p.hs4 === c)?.name ?? c
  const table = rows.length ? { caption: all ? `${charts.G7.allTitle}, ${shownYear}` : `${charts.G7.title}: ${name(hs4)}, ${shownYear}`, columns: ['Country', 'Exports (USD)'], rows: rows.map((r) => [r.country, r.value_usd]) } : undefined
  const toggle = allRows.length > 0 && (
    <div role="group" aria-label="Scope" style={{ display: 'flex', gap: 6 }}>
      <button type="button" className="btn" aria-pressed={!all} onClick={() => setScope('product')}>{charts.G7.scopeProduct}</button>
      <button type="button" className="btn" aria-pressed={all} onClick={() => setScope('all')}>{charts.G7.scopeAll}</button>
    </div>
  )
  const picker = list.length > 0 && !all && (
    <label className="slider">
      <span>{charts.ui.product}</span>
      <select value={hs4} onChange={(e) => setPicked(e.target.value)} aria-label={charts.ui.product}>
        {list.map((c) => <option key={c} value={c}>{name(c)} ({c})</option>)}
      </select>
    </label>
  )
  const viewToggle = rows.length > 0 && (
    <div role="group" aria-label="View" style={{ display: 'flex', gap: 6 }}>
      <button type="button" className="btn" aria-pressed={view === 'bars'} onClick={() => setView('bars')}>{charts.G7.viewBars}</button>
      <button type="button" className="btn" aria-pressed={view === 'map'} onClick={() => setView('map')}>{charts.G7.viewMap}</button>
    </div>
  )
  const slider = years.length > 1 && shownYear && (
    <label className="slider">
      <span>{charts.G7.year}: <strong>{shownYear}</strong></span>
      <input type="range" min={years[0]} max={years[years.length - 1]} step={1} value={shownYear} onChange={(e) => setPickedYear(Number(e.target.value))} aria-label={charts.G7.year} />
    </label>
  )
  const controls = (toggle || picker || viewToggle) && <>{toggle}{picker}{viewToggle}{slider}</>
  return (
    <ChartFrame id="G7" title={all ? charts.G7.allTitle : undefined} definition={all ? 'iepr' : undefined} hasData={rows.length > 0} loading={loading} reason={destinations && hs4 && rows.length === 0 ? charts.G7.empty : undefined} table={table} controls={controls || undefined}>
      {(w) => {
        const labelW = Math.min(150, w * 0.35)
        const x = scaleLinear().domain([0, rows[0].value_usd]).range([0, w - labelW - 70])
        return (
          <div>
            <p className="chart__hint" style={{ margin: '0 0 0.4rem' }}>
              {all ? <><strong>{allYear}</strong>. {charts.G7.allHint}</> : <><strong>{name(hs4)}</strong>, {shownYear}. {charts.G7.hint}</>}
              {!all && onProduct && <> <button type="button" className="linklike" onClick={() => onProduct(hs4)}>Explore this product →</button></>}
            </p>
            {view === 'map' ? (world.features ? <><G7Map rows={rows} features={world.features} width={w} /><p className="chart__hint">{charts.G7.mapHint}</p></> : <p className="not-available">{world.loading ? charts.ui.loading : charts.ui.notAvailable}</p>) : (
            <svg width={w} height={rows.length * 34 + 6} role="presentation">
              {rows.map((r, i) => (
                <g key={r.country} transform={`translate(0,${i * 34 + 4})`}>
                  <text x={labelW - 8} y={14} textAnchor="end" fontSize={12}>{r.country}</text>
                  <rect x={labelW} y={2} width={Math.max(2, x(r.value_usd))} height={22} fill={ACCENT} rx={2} />
                  <text x={labelW + x(r.value_usd) + 6} y={17} fontSize={12}>{usd(r.value_usd)}</text>
                </g>
              ))}
            </svg>)}
          </div>
        )
      }}
    </ChartFrame>
  )
}
