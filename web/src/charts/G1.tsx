import { useMemo, useState } from 'react'
import { area as d3area, line as d3line, scaleLinear, max as d3max } from 'd3'
import charts from '../content/charts.json'
import type { ConcentrationRow, Facts, Product, StoryEvent, Totals } from '../lib/types'
import ChartFrame from './ChartFrame'
import { ACCENT, INK, MUTED } from './palette'
import Tooltip from './Tooltip'
import { eventX, g1Points, nearest } from './g1data'
import { prefersReducedMotion } from './useSize'

export interface G1Props {
  totals?: Totals
  events?: StoryEvent[]
  facts?: Facts
  concentration?: ConcentrationRow[]
  products?: Product[]
  onEvent?: (id: string) => void
  state?: Record<string, unknown>
}

const M = { top: 28, right: 24, bottom: 76, left: 52 }
const usd = (v: number) => `$${(v / 1e9).toFixed(1)}B`

/** Exports over time: IEPR totals (all shipments incl. the U.S. mainland). Annual or monthly, driven by the chapter state. */
export default function G1({ totals, events = [], concentration, products, onEvent, state = {} }: G1Props) {
  const mode = state.mode === 'monthly' ? 'monthly' : 'annual'
  const start = state.start as string | undefined
  const end = state.end as string | undefined
  const markerIds = (state.markers as string[] | undefined) ?? []
  const annotate = (state.annotate as string[] | undefined) ?? []
  const reveal = state.reveal === 'latest' ? 'latest' : 'all'
  const focus = state.focus as string | undefined
  const paradox = state.paradox === true
  const [hover, setHover] = useState<number | null>(null)
  const motion = !prefersReducedMotion()

  const points = useMemo(() => (totals ? g1Points(totals, mode, start, end) : []), [totals, mode, start, end])
  const full = points.filter((p) => !p.partial)
  const peak = full.length ? full.reduce((a, b) => (b.value > a.value ? b : a)) : undefined
  const topName = (year: number) => {
    const row = concentration?.find((c) => c.year === year)
    const name = products?.find((p) => p.hs4 === row?.top1_hs4)?.name
    return row && name ? `${name} (${Math.round(row.top1_share * 100)}%)` : null
  }
  const table = totals && {
    caption: `${charts.G1.title} (${mode === 'annual' ? charts.G1.annual : charts.G1.monthly}), US dollars`,
    columns: [mode === 'annual' ? 'Year' : 'Month', 'Exports (USD)', 'Months of data'],
    rows: points.map((p) => [p.label, Math.round(p.value), p.partial ? p.months ?? null : mode === 'annual' ? 12 : 1]),
  }

  return (
    <ChartFrame id="G1" hasData={points.length > 0} table={table}>
      {(w) => {
        const h = Math.max(240, Math.min(400, Math.round(w * 0.55)))
        const iw = w - M.left - M.right
        const ih = h - M.top - M.bottom
        const xs = points.map((p) => p.x)
        const pad = mode === 'monthly' ? 1 / 24 : 0.4
        const x = scaleLinear().domain([Math.min(...xs) - pad, Math.max(...xs) + pad]).range([0, iw])
        const y = scaleLinear().domain([0, (d3max(points, (p) => p.value) ?? 1) * 1.1]).nice().range([ih, 0])
        const line = d3line<(typeof points)[number]>().x((p) => x(p.x)).y((p) => y(p.value))
        const areaGen = d3area<(typeof points)[number]>().x((p) => x(p.x)).y0(ih).y1((p) => y(p.value))
        const solid = points.filter((p) => !p.partial)
        const partial = points.find((p) => p.partial)
        const last = solid[solid.length - 1] ?? points[points.length - 1]
        const first = solid[0] ?? points[0]
        const spanYears = Math.max(...xs) - Math.min(...xs)
        const ticks = mode === 'annual'
          ? solid.map((p) => p.x).filter((_, i) => spanYears <= 12 || i % 4 === 0)
          : Array.from({ length: Math.ceil(spanYears) + 2 }, (_, i) => Math.ceil(Math.min(...xs)) + i).filter((v) => v <= Math.max(...xs) + 0.001)
        const yTicks = y.ticks(5)
        const markers = events.filter((e) => markerIds.includes(e.id))
        const hp = hover === null ? null : points[hover]
        const move = (clientX: number, rect: DOMRect) => setHover(nearest(points, x.invert(clientX - rect.left - M.left)))
        const hiddenLine = reveal === 'latest'
        return (
          <div style={{ position: 'relative' }}>
            <svg width={w} height={h} role="presentation"
              tabIndex={0}
              aria-label={charts.G1.aria}
              onMouseMove={(e) => move(e.clientX, e.currentTarget.getBoundingClientRect())}
              onMouseLeave={() => setHover(null)}
              onBlur={() => setHover(null)}
              onKeyDown={(e) => {
                if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                  e.preventDefault()
                  setHover((h0) => Math.min(points.length - 1, Math.max(0, (h0 ?? (e.key === 'ArrowRight' ? -1 : points.length)) + (e.key === 'ArrowRight' ? 1 : -1))))
                } else if (e.key === 'Escape') setHover(null)
              }}>
              <g transform={`translate(${M.left},${M.top})`}>
                {yTicks.map((t) => (
                  <g key={t} className="axis" transform={`translate(0,${y(t)})`}>
                    <line x1={0} x2={iw} /><text x={-8} dy="0.32em" textAnchor="end">{`$${t / 1e9}B`}</text>
                  </g>
                ))}
                {ticks.map((t) => (
                  <g key={t} className="axis" transform={`translate(${x(t)},${ih})`}>
                    <line y2={5} /><text y={20} textAnchor="middle">{Math.round(t)}</text>
                  </g>
                ))}
                {focus && (() => {
                  const [fy, fm] = focus.split('-').map(Number)
                  const fx = x(fy + ((fm ?? 1) - 1) / 12)
                  return <rect x={fx - (mode === 'monthly' ? iw / points.length / 2 : 0)} y={0} width={mode === 'monthly' ? iw / points.length : 1} height={ih} fill={ACCENT} opacity={0.12} />
                })()}
                <g style={{ opacity: hiddenLine ? 0 : 1, transition: motion ? 'opacity 0.6s' : undefined }}>
                  <path d={areaGen(solid) ?? ''} fill={ACCENT} opacity={0.1} />
                  <path d={line(solid) ?? ''} fill="none" stroke={ACCENT} strokeWidth={2.5} />
                </g>
                {partial && (
                  <g>
                    <circle cx={x(partial.x)} cy={y(partial.value)} r={5} fill="#fff" stroke={MUTED} strokeWidth={2} />
                    <text x={x(partial.x) + 6} y={y(partial.value) + 20} textAnchor="end" fontSize={11}>{`${partial.label}: ${charts.G1.partialNote.toLowerCase()} (${partial.months})`}</text>
                  </g>
                )}
                {/* annotations */}
                {(annotate.includes('latest') || hiddenLine) && last && (
                  <g>
                    <circle cx={x(last.x)} cy={y(last.value)} r={6} fill={ACCENT} />
                    <text x={x(last.x)} y={y(last.value) - 12} textAnchor="end" fontWeight={700}>{`${last.label}: ${usd(last.value)}`}</text>
                  </g>
                )}
                {!hiddenLine && annotate.includes('first') && first && (
                  <g><circle cx={x(first.x)} cy={y(first.value)} r={5} fill={ACCENT} />
                    <text x={x(first.x) + 4} y={y(first.value) + 22} fontWeight={700}>{`${first.label}: ${usd(first.value)}`}</text></g>
                )}
                {!hiddenLine && (annotate.includes('peak') || paradox) && peak && (
                  <g><circle cx={x(peak.x)} cy={y(peak.value)} r={6} fill="#fff" stroke={ACCENT} strokeWidth={3} />
                    <text x={x(peak.x)} y={y(peak.value) - 12} textAnchor="middle" fontWeight={700}>{`${peak.label}: ${usd(peak.value)}`}</text></g>
                )}
                {paradox && peak && (
                  <text x={8} y={ih - 30} fontSize={12} fill={INK}><tspan x={8}>{charts.G1.paradox1}</tspan><tspan x={8} dy={16}>{charts.G1.paradox2}</tspan></text>
                )}
                {/* event markers */}
                {markers.map((e, i) => {
                  const ex = eventX(e, mode)
                  const inside = ex !== null && ex >= x.domain()[0] && ex <= x.domain()[1]
                  if (ex === null) return null
                  const px = inside ? x(ex) : 0
                  const label = inside ? `${e.title}` : `${e.year} ${charts.G1.before}`
                  return (
                    <g key={e.id} transform={`translate(${px},${ih + 30 + (i % 3) * 14})`} tabIndex={0} role="button" aria-label={`${e.date}: ${e.title}`}
                      style={{ cursor: 'pointer' }} onClick={() => onEvent?.(e.id)}
                      onKeyDown={(k) => { if (k.key === 'Enter' || k.key === ' ') { k.preventDefault(); onEvent?.(e.id) } }}>
                      {inside && <line y1={-(ih + 30 + (i % 3) * 14)} y2={-6} stroke={INK} strokeDasharray="2 3" opacity={0.5} />}
                      <circle r={6} fill="#fff" stroke={INK} strokeWidth={2} />
                      <text x={inside && mode === 'annual' ? 0 : 10} y={inside && mode === 'annual' ? 20 : 4} textAnchor={inside && mode === 'annual' ? 'middle' : 'start'} fontSize={11}>{inside ? (mode === 'monthly' ? e.month : Math.round(ex)) : label}</text>
                    </g>
                  )
                })}
                {hp && (
                  <g pointerEvents="none">
                    <line x1={x(hp.x)} x2={x(hp.x)} y1={0} y2={ih} stroke={INK} opacity={0.35} />
                    <circle cx={x(hp.x)} cy={y(hp.value)} r={5} fill={ACCENT} stroke="#fff" strokeWidth={2} />
                  </g>
                )}
              </g>
            </svg>
            {hp && (
              <Tooltip x={M.left + x(hp.x)} y={M.top + y(hp.value)}>
                <strong>{hp.label}</strong>: {usd(hp.value)}
                {hp.partial ? ` (${hp.months} months)` : ''}
                {mode === 'annual' && topName(hp.x) ? <><br />{topName(hp.x)}</> : null}
              </Tooltip>
            )}
          </div>
        )
      }}
    </ChartFrame>
  )
}
