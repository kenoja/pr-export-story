import type { Facts } from './types'

const PLACEHOLDER = /\{(\w+)\}/g

/** Replace {fact_key} by the fact's value. Unknown keys render "[missing: key]" and log an error; null facts render "n/a". */
export function fill(text: string, facts: Facts | undefined): string {
  return text.replace(PLACEHOLDER, (_m, key: string) => {
    const f = facts?.[key]
    if (!f) {
      console.error(`fill(): unknown fact key "${key}"`)
      return `[missing: ${key}]`
    }
    return f.value === null ? 'n/a' : String(f.value)
  })
}

export function placeholders(text: string): string[] {
  return [...text.matchAll(PLACEHOLDER)].map((m) => m[1])
}

export function wordCount(text: string): number {
  return text.replace(PLACEHOLDER, '1').split(/\s+/).filter(Boolean).length
}
