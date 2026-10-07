import { useEffect, useState } from 'react'
import type { DataFiles, DataName } from './types'

export type LoadResult<T> = { data: T; error?: undefined } | { data?: undefined; error: string }

const cache = new Map<string, Promise<LoadResult<unknown>>>()

/** Fetch data/<name>.json once. A missing or broken file resolves to {error: 'not available'}, never throws. */
export function load<N extends DataName>(name: N): Promise<LoadResult<DataFiles[N]>> {
  let p = cache.get(name)
  if (!p) {
    p = fetch(`${import.meta.env.BASE_URL}data/${name}.json`)
      .then(async (r): Promise<LoadResult<unknown>> => {
        if (!r.ok) return { error: 'not available' }
        return { data: await r.json() }
      })
      .catch((): LoadResult<unknown> => ({ error: 'not available' }))
    cache.set(name, p)
  }
  return p as Promise<LoadResult<DataFiles[N]>>
}

export function clearCache(): void {
  cache.clear()
}

export interface UseData<T> { data: T | undefined; error: string | undefined; loading: boolean }

/** Pass `enabled=false` to postpone loading (e.g. explorer files before the explorer is visible). */
export function useData<N extends DataName>(name: N, enabled = true): UseData<DataFiles[N]> {
  const [state, setState] = useState<UseData<DataFiles[N]>>({ data: undefined, error: undefined, loading: enabled })
  useEffect(() => {
    if (!enabled) return
    let live = true
    load(name).then((r) => {
      if (live) setState({ data: r.data, error: r.error, loading: false })
    })
    return () => { live = false }
  }, [name, enabled])
  return state
}
