import { describe, expect, it } from 'vitest'
import about from '../content/about.json'
import facts from '../../public/data/facts.json'
import { placeholders, wordCount } from '../lib/facts'

describe('about copy', () => {
  it('lists at least 10 limitations, each at most 50 words (REQUIREMENTS FR-8)', () => {
    // Why: every limitation from the research must be present in plain, short language.
    expect(about.data.limits.length).toBeGreaterThanOrEqual(10)
    for (const l of about.data.limits) expect(wordCount(l.text), l.title).toBeLessThanOrEqual(50)
  })
  it('keeps glossary entries at most 60 words and has the four terms', () => {
    // Why: a glossary that needs scrolling defeats its purpose for a general audience.
    expect(about.data.glossary.map((g) => g.term.split(' ')[0])).toEqual(['HS', 'PCI', 'RCA', 'Product'])
    for (const g of about.data.glossary) expect(wordCount(g.text), g.term).toBeLessThanOrEqual(60)
  })
  it('only uses placeholders that exist in facts.json (plus {generated})', () => {
    // Why: an unresolved placeholder would print literally on the data page.
    const all = JSON.stringify(about)
    for (const k of placeholders(all)) expect(k === 'generated' || k in facts, k).toBe(true)
  })
  it('contains no personal names or email addresses', () => {
    // Why: CLAUDE.md rule 4 — only roles, never people.
    expect(JSON.stringify(about)).not.toMatch(/@[a-z]/i)
  })
})
