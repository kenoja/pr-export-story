import { useSyncExternalStore } from 'react'

export type Lang = 'en' | 'es'
let current: Lang = 'en'
const listeners = new Set<() => void>()

export function setLang(l: Lang): void {
  current = l
  listeners.forEach((f) => f())
}

/** Language choice (stretch S5 skeleton). Spanish copy is not written yet: every text stays English and the page says so. */
export function useLang(): Lang {
  return useSyncExternalStore((cb) => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => current)
}
