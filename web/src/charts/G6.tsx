import { useState } from 'react'
import charts from '../content/charts.json'
import type { Totals } from '../lib/types'
import ChartFrame from './ChartFrame'
import { ACCENT } from './palette'

export interface G6Props { totals?: Totals; state?: Record<string, unknown> }

const MAINLAND = '#94a3b8'

/** 10 x 10 waffle: foreign destinations vs the U.S. mainland, from IEPR Exhibit 10 (all outbound shipments). */
export default function G6({ totals, state = {} }: G6Props) {
  const rows = totals?.foreign_share ?? []
  const years = rows.map((r) => r.year)
  const latest = years.length ? Math.max(...years) : 0
  const [picked, setPicked] = useState<number | null>(null)
  const year = picked ?? (typeof state.year === 'number' ? state.year : latest)
  const row = rows.find((r) => r.year === year) ?? rows[rows.length - 1]
  const foreign = row ? Math.round(row.share * 100) : 0
  const table = rows.length ? {
    caption: `${charts.G6.title}, IEPR Exhibit 10`,
    columns: ['Year', 'To foreign countries (USD)', 'All shipments (USD)', 'Foreign share'],
    rows: rows.map((r) => [r.year, r.foreign_usd, r.total_usd, `${Math.round(r.share * 1000) / 10}%`]),
  } : undefined
  const controls = rows.length > 1 && (
    <label className="slider">
      <span>{charts.ui.year}: <strong>{row?.year}</strong></span>
      <input type="range" min={years[0]} max={latest} step={1} value={row?.year ?? latest} onChange={(e) => setPicked(Number(e.target.value))} aria-label={charts.ui.year} />
    </label>
  )
  return (
    <ChartFrame id="G6" hasData={!!row} table={table} controls={controls || undefined}>
      {(w) => {
        const size = Math.max(180, Math.min(240, w - 8))
        const cell = size / 10
        return (
          <div className="waffle">
            <svg width={size} height={size} role="presentation">
              {Array.from({ length: 100 }, (_, i) => {
                const col = i % 10
                const rowIdx = Math.floor(i / 10)
                // fill from the bottom-left so the foreign part reads as a rising block
                const n = (9 - rowIdx) * 10 + col
                const isForeign = n < foreign
                return <rect key={i} x={col * cell + 1.5} y={rowIdx * cell + 1.5} width={cell - 3} height={cell - 3} rx={2} fill={isForeign ? ACCENT : MAINLAND} />
              })}
            </svg>
            <div className="waffle__key">
              <p><span className="legend__sw" style={{ background: MAINLAND }} /> <strong>{100 - foreign}</strong> {charts.G6.note} {charts.G6.mainland}</p>
              <p><span className="legend__sw" style={{ background: ACCENT }} /> <strong>{foreign}</strong> {charts.G6.note} {charts.G6.foreign}</p>
              <p className="chart__hint">{charts.G6.squares}</p>
            </div>
          </div>
        )
      }}
    </ChartFrame>
  )
}
