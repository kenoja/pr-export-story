import { useEffect, useState } from 'react'

export const SECTIONS = ['story', 'explore', 'data', 'project'] as const
export type Section = (typeof SECTIONS)[number]
export interface Route { section: Section; param: string | null }

/** Parse a location hash like "#story/c3" or "#explore/3002". Unknown hashes fall back to the story. */
export function parseHash(hash: string): Route {
  const [head, ...rest] = hash.replace(/^#\/?/, '').split('/')
  const section = (SECTIONS as readonly string[]).includes(head) ? (head as Section) : 'story'
  const param = rest.join('/') || null
  return { section, param }
}

export function formatHash(r: Route): string {
  return `#${r.section}${r.param ? '/' + r.param : ''}`
}

export function useRoute(): Route {
  const [route, setRoute] = useState<Route>(() => parseHash(window.location.hash))
  useEffect(() => {
    const on = () => setRoute(parseHash(window.location.hash))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

/** True while the hash is "#present" (presentation mode, stretch S1). */
export function usePresent(): boolean {
  const [on, setOn] = useState(() => window.location.hash === '#present')
  useEffect(() => {
    const f = () => setOn(window.location.hash === '#present')
    window.addEventListener('hashchange', f)
    return () => window.removeEventListener('hashchange', f)
  }, [])
  return on
}
