import { useMemo } from 'react'
import G10 from '../charts/G10'
import { neighbourMap } from '../charts/g9data'
import { MIN_VALUE } from '../config'
import site from '../content/site.json'
import type { StoryData } from '../story/useStoryData'
import { fill } from '../lib/facts'
import type { UseData } from '../lib/data'
import type { Hs6File, Product, TrajectoryRow } from '../lib/types'

export type ExplorerData = Pick<StoryData, 'trajectories' | 'series' | 'products' | 'productSpace' | 'pci' | 'destinations' | 'peers' | 'facts'> & { hs6: UseData<Hs6File> }
interface Props { hs4: string; data: ExplorerData; onSelect: (hs4: string) => void }

const usd = (v: number) => (v >= 1e9 ? `$${(v / 1e9).toFixed(1)}B` : v >= 1e6 ? `$${Math.round(v / 1e6)}M` : `$${Math.round(v / 1e3)}K`)

export default function ProductPanel({ hs4, data, onSelect }: Props) {
  const products = useMemo(() => data.products.data ?? [], [data.products.data])
  const product = products.find((p) => p.hs4 === hs4)
  const series = data.series.data
  const latest = series?.[hs4]?.[series[hs4].length - 1]
  const traj: TrajectoryRow | undefined = data.trajectories.data?.find((t) => t.hs4 === hs4)
  const nb = useMemo(() => (data.productSpace.data ? neighbourMap(data.productSpace.data.edges) : null), [data.productSpace.data])
  const byCode = useMemo(() => new Map(products.map((p) => [p.hs4, p])), [products])
  const neighbours = useMemo(() => {
    const ids = [...(nb?.get(product?.hs92 ?? hs4) ?? [])]
    const val = (id: string) => series?.[id]?.[series[id].length - 1]?.value_usd ?? 0
    return ids.map((id) => byCode.get(id)).filter((p): p is Product => !!p).sort((a, b) => val(b.hs4) - val(a.hs4) || a.name.localeCompare(b.name))
  }, [nb, hs4, product, series, byCode])
  if (!product) return <p className="not-available" role="status">{site.notAvailable}: {hs4}</p>
  return (
    <article className="panel" aria-labelledby="panel-h">
      <header>
        <h2 id="panel-h">{product.name}</h2>
        <p className="panel__meta">
          <span className="chip">{site.explore.hs4} {product.hs4}</span>
          <span className="chip">{site.explore.sector}: {product.sector}</span>
          {traj && <span className={`chip chip--${traj.status}`}>{site.explore.status} ({traj.start_year}): {site.explore.statusLabels[traj.status]}</span>}
        </p>
        <p>{site.explore.latest}: <strong>{latest && latest.value_usd >= MIN_VALUE ? `${usd(latest.value_usd)} (${series![hs4][series![hs4].length - 1].year})` : site.explore.notExported}</strong></p>
      </header>
      <G10 hs4={hs4} products={products} series={series} pci={data.pci.data} destinations={data.destinations.data} peers={data.peers.data} loading={data.pci.loading || data.destinations.loading || data.peers.loading} />
      {data.hs6.data?.products[hs4] && (
        <section className="panel__in" aria-labelledby="in-h">
          <h3 id="in-h">{site.explore.inside}</h3>
          <p className="chart__hint">{fill(site.explore.insideNote, data.facts.data)}</p>
          <ul className="in-list">
            {data.hs6.data.products[hs4].map((r) => (
              <li key={r.hs6}>
                <span className="in-list__bar" style={{ width: `${Math.max(2, r.share * 100)}%` }} aria-hidden="true" />
                <span><strong>{r.name}</strong> <span className="search__code">{r.hs6}</span> {usd(r.value_usd)} ({Math.round(r.share * 1000) / 10}%)</span>
              </li>
            ))}
          </ul>
          {hs4 === '3004' && data.facts.data?.insulin_300431_latest_usd?.value === 0 && <p className="chart__hint">{fill(site.explore.insulin, data.facts.data)}</p>}
        </section>
      )}
      <section className="panel__nb" aria-labelledby="nb-h">
        <h3 id="nb-h">{site.explore.neighbours}</h3>
        <p className="chart__hint">{site.explore.neighboursNote}</p>
        {neighbours.length === 0 ? <p className="not-available">{data.productSpace.loading ? '…' : site.notAvailable}</p> : (
          <ul className="nb-list">
            {neighbours.map((n) => {
              const v = series?.[n.hs4]?.[series[n.hs4].length - 1]?.value_usd ?? 0
              return (
                <li key={n.hs4}>
                  <button type="button" className="card-chip" onClick={() => onSelect(n.hs4)}>
                    {n.name} <span className="search__code">{n.hs4}</span>
                    {v >= MIN_VALUE ? <span className="badge badge--data"> {site.explore.exportsIt}: {usd(v)}</span> : null}
                  </button>
                </li>
              )
            })}
          </ul>
        )}
      </section>
    </article>
  )
}
