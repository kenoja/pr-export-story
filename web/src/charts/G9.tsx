import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { extent, scaleLinear, scaleSqrt, select, zoom as d3zoom, zoomIdentity } from 'd3'
import type { ZoomBehavior } from 'd3'
import charts from '../content/charts.json'
import type { PrSeries, Product, ProductSpace } from '../lib/types'
import ChartFrame from './ChartFrame'
import { ACCENT, INK, sectorColorMap } from './palette'
import Tooltip from './Tooltip'
import { latestRcaYear, neighbourMap, prNodes } from './g9data'
import { prefersReducedMotion } from './useSize'

export interface G9Props {
  productSpace?: ProductSpace
  products?: Product[]
  series?: PrSeries
  loading?: boolean
  /** Explore mode: the selected product is centred, its neighbours highlighted. */
  selected?: string | null
  /** Called on click. In the story this opens the explorer; in the explorer it selects the product. */
  onProduct?: (hs4: string) => void
  /** Plain mouse-wheel zooms (explorer). Off in the story, where the wheel must keep scrolling the page. */
  wheelZoom?: boolean
  state?: Record<string, unknown>
}

/** The Product Space: Atlas layout and links, with Puerto Rico's exports drawn on top. Zoom, pan, year slider, reset. */
export default function G9({ productSpace, products = [], series, loading, selected = null, onProduct, wheelZoom = false, state = {} }: G9Props) {
  const rcaYear = series ? latestRcaYear(series) : 0
  const firstYear = series ? Math.min(...Object.values(series)[0].map((p) => p.year)) : 0
  const [picked, setPicked] = useState<number | null>(null)
  const year = picked ?? (typeof state.year === 'number' ? state.year : rcaYear)
  const pr = useMemo(() => (series ? prNodes(series, year) : new Map()), [series, year])
  const nb = useMemo(() => (productSpace ? neighbourMap(productSpace.edges) : new Map<string, Set<string>>()), [productSpace])
  const names = useMemo(() => new Map(products.map((p) => [p.hs4, p])), [products])
  const clusterColors = useMemo(() => sectorColorMap(productSpace?.nodes.map((n) => n.cluster) ?? []), [productSpace])
  const [tip, setTip] = useState<{ x: number; y: number; text: string } | null>(null)
  const table = pr.size ? {
    caption: `${charts.G9.title}: Puerto Rico products, ${year}`,
    columns: ['Product', 'Exports (USD)', 'RCA'],
    rows: [...pr.values()].sort((a, b) => b.value - a.value).map((p) => [`${names.get(p.hs4)?.name ?? p.hs4} (${p.hs4})`, p.value, p.rca]),
  } : undefined
  const controls = series && rcaYear > firstYear && (
    <label className="slider">
      <span>{charts.G9.year}: <strong>{year}</strong></span>
      <input type="range" min={firstYear} max={rcaYear} step={1} value={year} onChange={(e) => setPicked(Number(e.target.value))} aria-label={charts.G9.year} />
    </label>
  )
  return (
    <ChartFrame id="G9" hasData={!!productSpace?.nodes.length && !!series} loading={loading} table={table} controls={controls || undefined}>
      {(w) => (
        <Map2 w={w} ps={productSpace!} pr={pr} nb={nb} names={names} colors={clusterColors} selected={selected} onProduct={onProduct} wheelZoom={wheelZoom}
          highlight={state.highlight} tip={tip} setTip={setTip} />
      )}
    </ChartFrame>
  )
}

function Map2({ w, ps, pr, nb, names, colors, selected, onProduct, wheelZoom, highlight, tip, setTip }: {
  w: number; ps: ProductSpace; pr: Map<string, { hs4: string; value: number; rca: number | null }>; nb: Map<string, Set<string>>
  names: Map<string, Product>; colors: Record<string, string>; selected: string | null; onProduct?: (hs4: string) => void; wheelZoom: boolean; highlight: unknown
  tip: { x: number; y: number; text: string } | null; setTip: (t: { x: number; y: number; text: string } | null) => void
}) {
  const h = Math.max(300, Math.min(480, Math.round(w * 0.75)))
  const svgRef = useRef<SVGSVGElement>(null)
  const zoomRef = useRef<ZoomBehavior<SVGSVGElement, unknown> | null>(null)
  const [t, setT] = useState({ k: 1, x: 0, y: 0 })
  const [hoverId, setHoverId] = useState<string | null>(null)
  const [ex, ey] = [extent(ps.nodes, (n) => n.x) as [number, number], extent(ps.nodes, (n) => n.y) as [number, number]]
  const sx = scaleLinear().domain(ex).range([14, w - 14])
  const sy = scaleLinear().domain(ey).range([14, h - 14])
  const pos = useMemo(() => new Map(ps.nodes.map((n) => [n.hs4, { x: sx(n.x), y: sy(n.y), cluster: n.cluster }])), [ps.nodes, w, h]) // eslint-disable-line react-hooks/exhaustive-deps
  const maxV = Math.max(1, ...[...pr.values()].map((p) => p.value))
  const rad = scaleSqrt().domain([0, maxV]).range([3, w < 520 ? 12 : 18])
  const showRca = highlight === 'rca'
  const edgePath = useMemo(() => ps.edges.map(([a, b]) => { const p = pos.get(a), q = pos.get(b); return p && q ? `M${p.x},${p.y}L${q.x},${q.y}` : '' }).join(''), [ps.edges, pos])
  const nbSet = selected ? nb.get(selected) ?? new Set<string>() : null
  const selEdges = useMemo(() => {
    if (!selected) return ''
    return [...(nb.get(selected) ?? [])].map((b) => { const p = pos.get(selected), q = pos.get(b); return p && q ? `M${p.x},${p.y}L${q.x},${q.y}` : '' }).join('')
  }, [selected, nb, pos])

  useEffect(() => {
    const el = svgRef.current
    if (!el) return
    const z = d3zoom<SVGSVGElement, unknown>().scaleExtent([1, 12]).filter((e: Event) => {
      const ev = e as WheelEvent & TouchEvent
      if (e.type === 'wheel') return wheelZoom || ev.ctrlKey || ev.metaKey
      if (e.type.startsWith('touch')) return (ev.touches?.length ?? 0) >= 2
      return !ev.button
    }).translateExtent([[0, 0], [w, h]]).on('zoom', (e) => setT({ k: e.transform.k, x: e.transform.x, y: e.transform.y }))
    zoomRef.current = z
    select(el).call(z).on('dblclick.zoom', null)
    return () => { select(el).on('.zoom', null) }
  }, [w, h, wheelZoom])

  const zoomTo = useCallback((id: string | null) => {
    const svg = svgRef.current, z = zoomRef.current
    if (!svg || !z) return
    const target = id ? pos.get(id) : null
    const tr = target ? zoomIdentity.translate(w / 2, h / 2).scale(4).translate(-target.x, -target.y) : zoomIdentity
    const s = select(svg)
    if (prefersReducedMotion()) s.call(z.transform, tr)
    else s.transition().duration(600).call(z.transform, tr)
  }, [pos, w, h])
  const prevSel = useRef<string | null>(null)
  useEffect(() => {
    if (selected === null && prevSel.current === null) return // nothing to move on first render
    prevSel.current = selected
    zoomTo(selected)
  }, [selected, zoomTo])
  const zoomBy = (f: number) => { if (svgRef.current && zoomRef.current) select(svgRef.current).call(zoomRef.current.scaleBy, f) }

  const label = (id: string) => `${names.get(id)?.name ?? id} (${id})`
  const prList = [...pr.values()]
  const labelled = new Set([...prList].sort((a, b) => b.value - a.value).slice(0, 6).map((p) => p.hs4))
  if (selected) { labelled.add(selected); nbSet?.forEach((n) => labelled.add(n)) }
  const kInv = 1 / t.k
  return (
    <div style={{ position: 'relative' }}>
      <svg ref={svgRef} width={w} height={h} role="presentation" style={{ overflow: 'hidden', touchAction: 'pan-y', background: '#fff', border: '1px solid var(--line)', borderRadius: 6 }}>
        <g transform={`translate(${t.x},${t.y}) scale(${t.k})`}>
          <path d={edgePath} stroke={INK} strokeOpacity={0.07} strokeWidth={kInv * 0.8} fill="none" />
          {selEdges && <path d={selEdges} stroke={ACCENT} strokeOpacity={0.8} strokeWidth={kInv * 1.6} fill="none" />}
          {ps.nodes.map((n) => {
            const p = pos.get(n.hs4)!
            if (pr.has(n.hs4)) return null
            const isNb = nbSet?.has(n.hs4)
            return (
              <circle key={n.hs4} cx={p.x} cy={p.y} r={(isNb ? 4.5 : 2.6) * kInv} fill={colors[n.cluster]} fillOpacity={selected && !isNb ? 0.18 : isNb ? 0.95 : 0.5}
                onMouseEnter={() => { setHoverId(n.hs4); setTip({ x: p.x * t.k + t.x, y: p.y * t.k + t.y - 8, text: label(n.hs4) }) }}
                onMouseLeave={() => { setHoverId(null); setTip(null) }} onClick={() => onProduct?.(n.hs4)} style={{ cursor: 'pointer' }} />
            )
          })}
          {prList.sort((a, b) => b.value - a.value).map((p) => {
            const q = pos.get(p.hs4)
            if (!q) return null
            const filled = p.rca !== null && p.rca >= 1
            const dim = (selected && selected !== p.hs4 && !nbSet?.has(p.hs4)) || (showRca && !filled)
            const text = `${label(p.hs4)}: PR exports $${Math.round(p.value / 1e6)}M${p.rca !== null ? `, RCA ${p.rca.toFixed(1)}` : ''}`
            const focusable = p.value >= 1e7
            return (
              <circle key={p.hs4} cx={q.x} cy={q.y} r={rad(p.value) * kInv * (w < 520 ? 1 : 1)} fill={filled ? ACCENT : '#fff'} fillOpacity={filled ? 0.85 : 0.9} stroke={ACCENT} strokeWidth={(selected === p.hs4 ? 3 : 1.6) * kInv} opacity={dim ? 0.25 : 1}
                tabIndex={focusable ? 0 : undefined} role={focusable ? 'button' : undefined} aria-label={focusable ? text : undefined} style={{ cursor: 'pointer' }}
                onMouseEnter={() => { setHoverId(p.hs4); setTip({ x: q.x * t.k + t.x, y: q.y * t.k + t.y - rad(p.value), text }) }} onMouseLeave={() => { setHoverId(null); setTip(null) }}
                onFocus={() => setTip({ x: q.x * t.k + t.x, y: q.y * t.k + t.y - rad(p.value), text })} onBlur={() => setTip(null)}
                onClick={() => onProduct?.(p.hs4)} onKeyDown={(e) => { if (e.key === 'Enter') onProduct?.(p.hs4) }} />
            )
          })}
          {[...labelled].map((id) => {
            const q = pos.get(id)
            if (!q) return null
            const name = names.get(id)?.name ?? id
            return <text key={id} x={q.x + 6 * kInv} y={q.y} dy="0.32em" fontSize={11 * kInv} fontWeight={id === selected ? 700 : 600} pointerEvents="none" stroke="#fff" strokeWidth={3 * kInv} paintOrder="stroke">{name.length > 24 ? name.slice(0, 23) + '…' : name}</text>
          })}
        </g>
      </svg>
      <div className="chart__controls" style={{ marginTop: 6 }}>
        <button type="button" className="btn" onClick={() => zoomBy(1.6)} aria-label={charts.G9.zoomIn}>+</button>
        <button type="button" className="btn" onClick={() => zoomBy(1 / 1.6)} aria-label={charts.G9.zoomOut}>−</button>
        <button type="button" className="btn" onClick={() => zoomTo(null)}>{charts.G9.reset}</button>
        <span className="chart__hint">{charts.G9.hint}</span>
      </div>
      <ul className="legend" aria-label="Legend">
        <li><span className="legend__sw" style={{ background: ACCENT, borderRadius: '50%' }} /> {charts.G9.legend_filled}</li>
        <li><span className="legend__sw" style={{ background: '#fff', border: `2px solid ${ACCENT}`, borderRadius: '50%' }} /> {charts.G9.legend_hollow}</li>
        <li><span className="legend__sw" style={{ background: '#94a3b8', borderRadius: '50%' }} /> {charts.G9.legend_other}</li>
      </ul>
      {tip && hoverId !== undefined && <Tooltip x={Math.min(Math.max(tip.x, 90), w - 90)} y={tip.y}>{tip.text}</Tooltip>}
    </div>
  )
}
