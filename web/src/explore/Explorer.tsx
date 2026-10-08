import { useCallback, useState } from 'react'
import G9 from '../charts/G9'
import { FOCUS } from '../config'
import site from '../content/site.json'
import { useData } from '../lib/data'
import type { Route } from '../lib/route'
import { useIdle } from '../story/useStoryData'
import ProductPanel from './ProductPanel'
import type { ExplorerData } from './ProductPanel'
import Search from './Search'

/** Explorer: search, Product Space map and a product panel. The selected product lives in the URL (#explore/<hs4>). */
export default function Explorer({ route }: { route: Route }) {
  const idle = useIdle(1500)
  const on = idle || route.section === 'explore'
  const products = useData('products', on)
  const series = useData('pr_series', on)
  const trajectories = useData('trajectories', on)
  const productSpace = useData('product_space', on)
  const pci = useData('pci', on)
  const destinations = useData('destinations', on)
  const peers = useData('peers', on)
  const facts = useData('facts', on)
  const hs6 = useData('hs6', on)
  const [last, setLast] = useState<string | null>(null)
  const fromRoute = route.section === 'explore' ? route.param : null
  if (fromRoute && fromRoute !== last) setLast(fromRoute)
  const selected = fromRoute ?? last
  const select = useCallback((hs4: string) => { window.location.hash = `#explore/${hs4}` }, [])
  const list = products.data
  const weight = useCallback((hs4: string) => series.data?.[hs4]?.[series.data[hs4].length - 1]?.value_usd ?? 0, [series.data])
  const data: ExplorerData = { facts, hs6, trajectories, series, products, productSpace, pci, destinations, peers }
  const names = new Map((list ?? []).map((p) => [p.hs4, p.name]))
  return (
    <div className="explorer">
      <p>{site.explore.intro}</p>
      {!on || products.loading ? <p className="not-available" role="status">{site.explore.loading}</p> : !list ? <p className="not-available">{site.notAvailable}</p> : (
        <>
          <Search products={list} weight={weight} onSelect={select} />
          {!selected && (
            <p className="explorer__start">{site.explore.start}{' '}
              {FOCUS.map((c) => <button key={c} type="button" className="card-chip" onClick={() => select(c)}>{names.get(c) ?? c} <span className="search__code">{c}</span></button>)}
            </p>
          )}
          <div className="explorer__grid">
            <div className="explorer__map">
              <G9 productSpace={productSpace.data} products={list} series={series.data} loading={productSpace.loading} selected={selected} onProduct={select} wheelZoom />
              <p className="chart__hint">{site.explore.mapHint}</p>
            </div>
            <div className="explorer__panel">
              {selected ? <ProductPanel hs4={selected} data={data} onSelect={select} /> : null}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
