import { useState } from 'react'
import { geoNaturalEarth1, geoPath, scaleSqrt } from 'd3'
import type { Destination } from '../lib/types'
import { ACCENT } from './palette'
import Tooltip from './Tooltip'
import { countryPoint, PUERTO_RICO } from './geo'
import type { CountryFeature } from './geo'

const usd = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : `$${Math.round(v / 1e6)}M`)

/** World map with a flow line from Puerto Rico to each destination (width = value). Names that cannot be placed are listed under the map. */
export default function G7Map({ rows, features, width }: { rows: Destination[]; features: CountryFeature[]; width: number }) {
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)
  const h = Math.round(width * 0.52)
  const projection = geoNaturalEarth1().fitExtent([[4, 4], [width - 4, h - 4]], { type: 'Sphere' })
  const path = geoPath(projection)
  const placed = rows.map((r) => ({ r, pt: countryPoint(r.country, features) })).filter((x): x is { r: Destination; pt: [number, number] } => x.pt !== null)
  const lost = rows.filter((r) => !placed.some((p) => p.r === r))
  const w = scaleSqrt().domain([0, Math.max(1, ...rows.map((r) => r.value_usd))]).range([1, width < 520 ? 7 : 11])
  const src = projection(PUERTO_RICO)!
  return (
    <div style={{ position: 'relative' }}>
      <svg width={width} height={h} role="presentation" style={{ overflow: 'hidden' }}>
        <path d={path({ type: 'Sphere' }) ?? ''} fill="#f1f5f9" />
        {features.map((f) => <path key={f.properties.name} d={path(f) ?? ''} fill="#cbd5e1" stroke="#fff" strokeWidth={0.4} />)}
        {placed.map(({ r, pt }) => {
          const p = projection(pt)!
          const text = `${r.country}: ${usd(r.value_usd)}`
          return (
            <g key={r.country} tabIndex={0} role="img" aria-label={text}
              onMouseEnter={() => setTip({ x: p[0], y: p[1] - 8, text })} onMouseLeave={() => setTip(null)} onFocus={() => setTip({ x: p[0], y: p[1] - 8, text })} onBlur={() => setTip(null)}>
              <path d={path({ type: 'LineString', coordinates: [PUERTO_RICO, pt] }) ?? ''} fill="none" stroke={ACCENT} strokeOpacity={0.55} strokeWidth={w(r.value_usd)} strokeLinecap="round" />
              <circle cx={p[0]} cy={p[1]} r={Math.max(3, w(r.value_usd) / 2 + 1)} fill={ACCENT} stroke="#fff" />
            </g>
          )
        })}
        <circle cx={src[0]} cy={src[1]} r={5} fill="#fff" stroke="#1f2933" strokeWidth={2} />
        <text x={src[0] - 8} y={src[1] + 14} textAnchor="end" fontSize={11} fontWeight={700}>Puerto Rico</text>
      </svg>
      {lost.length > 0 && <p className="chart__hint">Not placed on the map: {lost.map((r) => r.country).join(', ')} (see the data table).</p>}
      {tip && <Tooltip x={Math.min(Math.max(tip.x, 70), width - 70)} y={tip.y}>{tip.text}</Tooltip>}
    </div>
  )
}
