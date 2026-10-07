import { useEffect, useState } from 'react'
import { feature } from 'topojson-client'
import type { FeatureCollection, Geometry } from 'geojson'
import type { Topology, GeometryCollection } from 'topojson-specification'
import type { CountryFeature } from './geo'

let cache: Promise<CountryFeature[] | null> | null = null

/** Country shapes (Natural Earth 1:50m via the world-atlas package), fetched once and only when a map is shown. */
export function loadWorld(): Promise<CountryFeature[] | null> {
  cache ??= fetch(`${import.meta.env.BASE_URL}data/world-50m.json`)
    .then(async (r) => {
      if (!r.ok) return null
      const topo = (await r.json()) as Topology
      return (feature(topo, topo.objects.countries as GeometryCollection) as FeatureCollection<Geometry, { name: string }>).features as CountryFeature[]
    })
    .catch(() => null)
  return cache
}

export function useWorld(enabled: boolean): { features: CountryFeature[] | null; loading: boolean } {
  const [state, setState] = useState<{ features: CountryFeature[] | null; loading: boolean }>({ features: null, loading: enabled })
  useEffect(() => {
    if (!enabled) return
    let live = true
    loadWorld().then((features) => { if (live) setState({ features, loading: false }) })
    return () => { live = false }
  }, [enabled])
  return state
}
