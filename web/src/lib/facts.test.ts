import { describe, expect, it, vi } from 'vitest'
import chaptersFile from '../content/chapters.json'
import events from '../content/events.json'
import site from '../content/site.json'
import facts from '../../public/data/facts.json'
import { fill, placeholders, wordCount } from './facts'
import type { Chapter, Facts } from './types'

const F = facts as unknown as Facts
const chapters = chaptersFile.chapters as unknown as Chapter[]

describe('fill', () => {
  it('replaces known keys and flags unknown ones loudly', () => {
    // Why: a hand-typed or misspelt number must never reach the screen silently.
    const err = vi.spyOn(console, 'error').mockImplementation(() => {})
    expect(fill('{iepr_peak_year}', F)).toBe(String(F.iepr_peak_year.value))
    expect(fill('x {nope}', F)).toBe('x [missing: nope]')
    expect(err).toHaveBeenCalledOnce()
    err.mockRestore()
  })
  it('renders null facts as n/a', () => {
    // Why: missing data must show "n/a", never a made-up value.
    expect(fill('{k}', { k: { value: null, unit: '', label: '', source: '', computed_by: '', reason: 'x' } })).toBe('n/a')
  })
})

describe('copy', () => {
  const copyStrings = [
    ...chapters.flatMap((c) => [c.title, c.period, c.footnote, ...c.steps.map((s) => s.text)]),
    ...events.flatMap((e) => [e.text, e.how_to_see, e.date, e.title]),
  ]
  it('has no unresolved placeholders', () => {
    // Why: every number on screen must come from facts.json (CLAUDE.md rule 1).
    for (const t of copyStrings) for (const k of placeholders(t)) expect(F[k], `${k} in "${t}"`).toBeDefined()
  })
  it('keeps to the length limits', () => {
    // Why: short copy is a product requirement (REQUIREMENTS §3).
    for (const c of chapters) {
      expect(wordCount(c.title), c.id).toBeLessThanOrEqual(10)
      expect(wordCount(c.footnote), c.id).toBeLessThanOrEqual(30)
      expect(c.steps.length).toBeGreaterThanOrEqual(2)
      expect(c.steps.length).toBeLessThanOrEqual(4)
      let body = 0
      for (const s of c.steps) { expect(wordCount(s.text), c.id).toBeLessThanOrEqual(45); body += wordCount(s.text) }
      expect(body, c.id).toBeLessThanOrEqual(90)
      expect(c.cards.length, c.id).toBeGreaterThanOrEqual(1)
      expect(c.cards.length, c.id).toBeLessThanOrEqual(3)
    }
    for (const e of events) {
      expect(wordCount(e.text), e.id).toBeLessThanOrEqual(70)
      expect(wordCount(e.how_to_see), e.id).toBeLessThanOrEqual(25)
      expect(wordCount(e.title), e.id).toBeLessThanOrEqual(8)
    }
  })
  it('only references event cards that exist', () => {
    // Why: a card id with no event would open an empty panel.
    const ids = new Set(events.map((e) => e.id))
    for (const c of chapters) for (const id of c.cards) expect(ids.has(id), `${c.id}:${id}`).toBe(true)
  })
  it('avoids causal wording about data trends', () => {
    // Why: the data cannot support causal claims (CLAUDE.md rule 3).
    for (const t of copyStrings) expect(t, t).not.toMatch(/\b(caused|because of|due to|led to|resulted in|thanks to|as a result|triggered|sparked|drove|boosted)\b/i)
  })
  it('resolves every placeholder used in the site strings', () => {
    // Why: explorer notes like {hs6_year} must exist in facts.json or they would print literally.
    for (const k of placeholders(JSON.stringify(site))) if (k !== 'n' && k !== 'total') expect(F[k], k).toBeDefined() // {n}/{total}: presentation counter, filled in code
  })
  it('has site strings', () => {
    expect(site.nav.length).toBe(4)
  })
})
