import { useId, useMemo, useState } from 'react'
import site from '../content/site.json'
import type { Product } from '../lib/types'
import { searchProducts } from './searchProducts'

interface Props { products: Product[]; weight: (hs4: string) => number; onSelect: (hs4: string) => void }

/** ARIA combobox: type a name, alias or HS code; arrows move, Enter selects, Esc closes. */
export default function Search({ products, weight, onSelect }: Props) {
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const [idx, setIdx] = useState(0)
  const listId = useId()
  const hits = useMemo(() => searchProducts(products, q, weight), [products, q, weight])
  const choose = (hs4: string) => { onSelect(hs4); setQ(''); setOpen(false) }
  return (
    <div className="search">
      <label htmlFor={`${listId}-in`} className="search__label">{site.explore.searchLabel}</label>
      <input
        id={`${listId}-in`} type="text" role="combobox" autoComplete="off" placeholder={site.explore.searchPlaceholder}
        aria-expanded={open && hits.length > 0} aria-controls={listId} aria-autocomplete="list" aria-activedescendant={open && hits[idx] ? `${listId}-${idx}` : undefined}
        value={q}
        onChange={(e) => { setQ(e.target.value); setOpen(true); setIdx(0) }}
        onFocus={() => setOpen(true)}
        onBlur={() => window.setTimeout(() => setOpen(false), 120)}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setOpen(true); setIdx((i) => Math.min(hits.length - 1, i + 1)) }
          else if (e.key === 'ArrowUp') { e.preventDefault(); setIdx((i) => Math.max(0, i - 1)) }
          else if (e.key === 'Enter' && open && hits[idx]) { e.preventDefault(); choose(hits[idx].product.hs4) }
          else if (e.key === 'Escape') setOpen(false)
        }}
      />
      {open && q.trim() && (
        <ul id={listId} role="listbox" className="search__list" aria-label={site.explore.searchLabel}>
          {hits.length === 0 && <li role="option" aria-selected={false} aria-disabled="true" className="search__none">{site.explore.noResults}</li>}
          {hits.map((h, i) => (
            <li key={h.product.hs4} id={`${listId}-${i}`} role="option" aria-selected={i === idx} className={i === idx ? 'is-active' : ''}
              onMouseDown={(e) => { e.preventDefault(); choose(h.product.hs4) }} onMouseEnter={() => setIdx(i)}>
              <strong>{h.product.name}</strong> <span className="search__code">{h.product.hs4}</span>
              {h.via === 'alias' && <span className="search__via"> · {site.explore.matchedAlias}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
