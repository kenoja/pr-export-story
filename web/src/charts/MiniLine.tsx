import { line as d3line, scaleLinear } from 'd3'
import type { YV } from './g10data'
import { INK } from './palette'

export interface MiniSeries { label: string; color: string; dash?: string; points: YV[] }

interface Props {
  title: string
  caveat: string
  series: MiniSeries[]
  format: (v: number) => string
  hoverYear: number | null
  onHover: (y: number | null) => void
  width: number
  zeroBase?: boolean
  refLine?: number
}

/** A small line chart that shares a hovered year with its siblings (G10 small multiples). */
export default function MiniLine({ title, caveat, series, format, hoverYear, onHover, width, zeroBase = true, refLine }: Props) {
  const M = { top: 8, right: 10, bottom: 22, left: 44 }
  const h = 150
  const iw = width - M.left - M.right
  const ih = h - M.top - M.bottom
  const all = series.flatMap((s) => s.points.filter((p) => p.value !== null) as { year: number; value: number }[])
  if (!all.length) return <figure className="mini"><figcaption>{title}</figcaption><p className="not-available">—</p><p className="mini__caveat">{caveat}</p></figure>
  const years = all.map((p) => p.year)
  const x = scaleLinear().domain([Math.min(...years), Math.max(...years)]).range([0, iw])
  const vals = all.map((p) => p.value)
  const y = scaleLinear().domain([zeroBase ? 0 : Math.min(...vals), Math.max(...vals) * 1.05 || 1]).nice().range([ih, 0])
  const gen = d3line<YV>().defined((p) => p.value !== null).x((p) => x(p.year)).y((p) => y(p.value as number))
  const hv = hoverYear !== null ? series.map((s) => ({ s, p: s.points.find((q) => q.year === hoverYear) })).filter((r) => r.p && r.p.value !== null) : []
  return (
    <figure className="mini">
      <figcaption><strong>{title}</strong></figcaption>
      <svg width={width} height={h} role="img" aria-label={`${title}: ${series.map((s) => s.label).join(', ')}`}
        onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); onHover(Math.round(x.invert(e.clientX - r.left - M.left))) }}
        onMouseLeave={() => onHover(null)}>
        <g transform={`translate(${M.left},${M.top})`}>
          {y.ticks(3).map((t) => <g key={t} className="axis" transform={`translate(0,${y(t)})`}><line x1={0} x2={iw} /><text x={-6} dy="0.32em" textAnchor="end">{format(t)}</text></g>)}
          {[Math.min(...years), Math.max(...years)].map((yr) => <text key={yr} className="axis" x={x(yr)} y={ih + 16} textAnchor={yr === Math.min(...years) ? 'start' : 'end'}>{yr}</text>)}
          {refLine !== undefined && <line x1={0} x2={iw} y1={y(refLine)} y2={y(refLine)} stroke={INK} strokeDasharray="3 3" opacity={0.4} />}
          {series.map((s) => <path key={s.label} d={gen(s.points) ?? ''} fill="none" stroke={s.color} strokeWidth={2} strokeDasharray={s.dash} />)}
          {hoverYear !== null && <line x1={x(hoverYear)} x2={x(hoverYear)} y1={0} y2={ih} stroke={INK} opacity={0.35} />}
          {hv.map(({ s, p }) => <circle key={s.label} cx={x(hoverYear as number)} cy={y(p!.value as number)} r={3.5} fill={s.color} stroke="#fff" />)}
        </g>
      </svg>
      <p className="mini__legend">
        {series.map((s) => <span key={s.label}><span className="legend__sw" style={{ background: s.color }} /> {s.label}{hoverYear !== null ? (() => { const v = s.points.find((q) => q.year === hoverYear)?.value; return v == null ? '' : `: ${format(v)}` })() : ''}{' '}</span>)}
      </p>
      <p className="mini__caveat">{caveat}</p>
    </figure>
  )
}
