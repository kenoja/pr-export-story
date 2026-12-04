import { useMemo, useState } from 'react'
import { scaleLinear } from 'd3'
import charts from '../content/charts.json'
import site from '../content/site.json'
import type { Destinations, Pci, Peers, PrSeries, Product } from '../lib/types'
import ChartFrame from './ChartFrame'
import MiniLine from './MiniLine'
import { ACCENT } from './palette'
import { g10Data, PEER_ORDER } from './g10data'
import { useSize } from './useSize'

export interface G10Props {
  hs4: string
  products?: Product[]
  series?: PrSeries
  pci?: Pci
  destinations?: Destinations
  peers?: Peers
  loading?: boolean
}

const PEER_COLORS: Record<string, string> = { IRL: '#7c3aed', CHE: '#be123c', SGP: '#1d4ed8', USA: '#4d7c0f', DOM: '#b45309' }
const PEER_NAMES: Record<string, string> = { IRL: 'Ireland', CHE: 'Switzerland', SGP: 'Singapore', USA: 'United States', DOM: 'Dominican Republic' }
const usd = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `$${Math.round(v / 1e6)}M` : v >= 1e3 ? `$${Math.round(v / 1e3)}K` : `$${Math.round(v)}`)

/** Product panel small multiples: (a) exports, (b) complexity, (c) PR vs world, (d) destinations, (e) peers' RCA. Hovering a year syncs a, b, c, e and d. */
export default function G10({ hs4, products = [], series, pci, destinations, peers, loading }: G10Props) {
  const [hover, setHover] = useState<number | null>(null)
  const d = useMemo(() => g10Data(hs4, series, pci, destinations, peers), [hs4, series, pci, destinations, peers])
  const { ref, width } = useSize<HTMLDivElement>(640)
  const cols = width >= 640 ? 2 : 1
  const cw = Math.floor((width - (cols - 1) * 16) / cols)
  const name = products.find((p) => p.hs4 === hs4)?.name ?? hs4
  const hasData = d.exports.length > 0
  const destYear = hover !== null && d.destYears.includes(hover) ? hover : d.destYears[d.destYears.length - 1]
  const dest = (destinations?.[hs4]?.[String(destYear)] ?? []).slice(0, 5)
  const table = hasData ? {
    caption: `${name} (${hs4}): ${charts.G10.title}`,
    columns: ['Year', 'PR exports (USD)', 'PCI percentile', 'PR index', 'World index', 'PR RCA'],
    rows: d.exports.map((e) => [e.year, e.value, d.pciPct.find((p) => p.year === e.year)?.value ?? null, d.indexed.find((p) => p.year === e.year)?.pr?.toFixed(0) ?? null, d.indexed.find((p) => p.year === e.year)?.world?.toFixed(0) ?? null, d.rca.PR?.find((p) => p.year === e.year)?.value ?? null]),
  } : undefined
  const peerSeries = [
    ...(d.rca.PR ? [{ label: 'Puerto Rico', color: ACCENT, points: d.rca.PR }] : []),
    ...PEER_ORDER.filter((i) => d.rca[i]).map((i) => ({ label: i === 'DOM' ? `${PEER_NAMES[i]} (${site.explore.regional})` : PEER_NAMES[i], color: PEER_COLORS[i], points: d.rca[i], dash: '5 3' })),
  ]
  const common = { hoverYear: hover, onHover: setHover, width: cw }
  return (
    <ChartFrame id="G10" hasData={hasData} loading={loading} table={table} reason={undefined}>
      {() => (
        <div ref={ref} className="g10" style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, 1fr)`, gap: 16 }}>
          <MiniLine {...common} title={charts.G10.a} caveat="Foreign destinations only (Census)." series={[{ label: 'Puerto Rico', color: ACCENT, points: d.exports }]} format={usd} />
          <MiniLine {...common} title={charts.G10.b} caveat={d.pciPct.length ? `Share of goods this product is more complex than (Atlas, rank ${d.pciPct[d.pciPct.length - 1].rank} of ${d.pciPct[d.pciPct.length - 1].n} in ${d.pciPct[d.pciPct.length - 1].year}).` : 'No complexity data for this product.'}
            series={[{ label: 'More complex than', color: '#7c3aed', points: d.pciPct }]} format={(v) => `${Math.round(v)}%`} zeroBase />
          <MiniLine {...common} title={charts.G10.c} caveat="Both lines are 100 in the first Census year: growth, not size. World: Atlas goods data."
            series={[{ label: 'Puerto Rico', color: ACCENT, points: d.indexed.map((p) => ({ year: p.year, value: p.pr })) }, { label: 'World', color: '#64748b', dash: '6 3', points: d.indexed.map((p) => ({ year: p.year, value: p.world })) }]} format={(v) => String(Math.round(v))} refLine={100} />
          <figure className="mini">
            <figcaption><strong>{charts.G10.d}</strong>{destYear ? `, ${destYear}` : ''}</figcaption>
            {dest.length ? (() => {
              const x = scaleLinear().domain([0, dest[0].value_usd]).range([0, Math.max(40, cw - 150)])
              return (
                <svg width={cw} height={dest.length * 26 + 4} role="img" aria-label={`${charts.G10.d}, ${destYear}`}>
                  {dest.map((r, i) => (
                    <g key={r.country} transform={`translate(0,${i * 26 + 2})`}>
                      <text x={84} y={14} textAnchor="end" fontSize={11}>{r.country.length > 14 ? r.country.slice(0, 13) + '…' : r.country}</text>
                      <rect x={90} y={2} width={Math.max(2, x(r.value_usd))} height={16} fill={ACCENT} rx={2} />
                      <text x={94 + x(r.value_usd)} y={14} fontSize={11}>{usd(r.value_usd)}</text>
                    </g>
                  ))}
                </svg>
              )
            })() : <p className="not-available">—</p>}
            <p className="mini__caveat">Top five foreign destinations (Census). Shipments to the U.S. mainland are not included. Hover a year on the other charts.</p>
          </figure>
          {peerSeries.length > 1 ? (
            <div style={{ gridColumn: '1 / -1' }}>
              <MiniLine {...common} width={width} title={charts.G10.e} caveat="RCA above 1 means the product is a bigger share of that economy's exports than of world exports (Atlas)." series={peerSeries} format={(v) => v.toFixed(1)} refLine={1} />
            </div>
          ) : (
            <p className="mini__caveat" style={{ gridColumn: '1 / -1' }}>{site.explore.noPeers}</p>
          )}
        </div>
      )}
    </ChartFrame>
  )
}
