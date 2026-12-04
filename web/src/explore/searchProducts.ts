import type { Product } from '../lib/types'

const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()

export interface Hit { product: Product; score: number; via: 'code' | 'alias' | 'name' }

/** Search products by HS code, alias or name. Higher score = better match; ties go to the larger Puerto Rico export (weight). */
export function searchProducts(products: Product[], query: string, weight: (hs4: string) => number = () => 0, limit = 8): Hit[] {
  const q = norm(query)
  if (!q) return []
  const tokens = q.split(/\s+/)
  const hits: Hit[] = []
  for (const p of products) {
    const name = norm(p.name)
    const aliases = (p.aliases ?? []).map(norm)
    let score = 0
    let via: Hit['via'] = 'name'
    if (/^\d+$/.test(q)) {
      if (p.hs4 === q) { score = 100; via = 'code' } else if (p.hs4.startsWith(q)) { score = 80; via = 'code' }
    }
    if (!score && aliases.includes(q)) { score = 90; via = 'alias' }
    if (!score && aliases.some((a) => a.includes(q))) { score = 70; via = 'alias' }
    if (!score && name.startsWith(q)) score = 75
    if (!score && tokens.every((t) => name.includes(t))) score = 60
    if (score) hits.push({ product: p, score, via })
  }
  return hits.sort((a, b) => b.score - a.score || weight(b.product.hs4) - weight(a.product.hs4) || a.product.name.localeCompare(b.product.name)).slice(0, limit)
}
