import { useState } from 'react'
import { scaleBand, scaleLinear } from 'd3'
import charts from '../content/charts.json'
import jobs from '../content/jobs.json'
import ChartFrame from './ChartFrame'
import { ACCENT } from './palette'
import Tooltip from './Tooltip'

const M = { top: 24, right: 16, bottom: 40, left: 44 }
const AG = '#b45309'

export interface G5Props { state?: Record<string, unknown> }

/** Jobs by decade: fishing and agriculture against manufacturing (secondary, hand-compiled figures from the story beats). */
export default function G5({ state = {} }: G5Props) {
  const upTo = (state.upTo as string | undefined) ?? '1970s'
  const shown = jobs.decades.filter((d) => d.decade <= upTo)
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)
  const table = {
    caption: `${charts.G5.title} (${jobs.unit})`,
    columns: ['Decade', charts.G5.agriculture, charts.G5.manufacturing],
    rows: jobs.decades.map((d) => [d.decade, d.agriculture, d.manufacturing]),
  }
  return (
    <ChartFrame id="G5" hasData table={table}>
      {(w) => {
        const h = Math.max(240, Math.min(360, Math.round(w * 0.6)))
        const iw = w - M.left - M.right
        const ih = h - M.top - M.bottom
        const x0 = scaleBand().domain(jobs.decades.map((d) => d.decade)).range([0, iw]).paddingInner(0.25)
        const x1 = scaleBand().domain(['agriculture', 'manufacturing']).range([0, x0.bandwidth()]).padding(0.08)
        const y = scaleLinear().domain([0, 250]).range([ih, 0])
        return (
          <div style={{ position: 'relative' }}>
            <svg width={w} height={h} role="presentation">
              <g transform={`translate(${M.left},${M.top})`}>
                {y.ticks(5).map((t) => (
                  <g key={t} className="axis" transform={`translate(0,${y(t)})`}><line x1={0} x2={iw} /><text x={-8} dy="0.32em" textAnchor="end">{t}</text></g>
                ))}
                <text x={-M.left + 4} y={-10} fontSize={11} className="axis">{charts.G5.unit}</text>
                {shown.map((d) => (
                  <g key={d.decade} transform={`translate(${x0(d.decade)},0)`}>
                    {(['agriculture', 'manufacturing'] as const).map((k) => {
                      const v = d[k]
                      const text = `${d.decade}: ${charts.G5[k]}, ${v} ${charts.G5.unit}`
                      return (
                        <g key={k} tabIndex={0} aria-label={text}
                          onMouseEnter={() => setTip({ x: M.left + (x0(d.decade) ?? 0) + (x1(k) ?? 0) + x1.bandwidth() / 2, y: M.top + y(v), text })}
                          onMouseLeave={() => setTip(null)} onFocus={() => setTip({ x: M.left + (x0(d.decade) ?? 0) + (x1(k) ?? 0) + x1.bandwidth() / 2, y: M.top + y(v), text })} onBlur={() => setTip(null)}>
                          <rect x={x1(k)} y={y(v)} width={x1.bandwidth()} height={ih - y(v)} fill={k === 'agriculture' ? AG : ACCENT} />
                          <text x={(x1(k) ?? 0) + x1.bandwidth() / 2} y={y(v) - 4} textAnchor="middle" fontSize={11}>{v}</text>
                        </g>
                      )
                    })}
                    <text className="axis" x={x0.bandwidth() / 2} y={ih + 20} textAnchor="middle">{d.decade}</text>
                  </g>
                ))}
                <line x1={0} x2={iw} y1={ih} y2={ih} stroke="#1f2933" />
              </g>
              <g transform={`translate(${M.left},${h - 6})`} fontSize={11}>
                <rect y={-9} width={10} height={10} fill={AG} /><text x={14}>{charts.G5.agriculture}</text>
                <rect x={w * 0.5 - M.left} y={-9} width={10} height={10} fill={ACCENT} /><text x={w * 0.5 - M.left + 14}>{charts.G5.manufacturing}</text>
              </g>
            </svg>
            {tip && <Tooltip x={tip.x} y={tip.y}>{tip.text}</Tooltip>}
          </div>
        )
      }}
    </ChartFrame>
  )
}
