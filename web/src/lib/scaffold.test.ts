import { describe, expect, it } from 'vitest'
import events from '../content/events.json'

describe('events.json', () => {
  it('has only verified events with at least one http(s) source and text of at most 70 words', () => {
    // Why: the story may only publish historical claims that trace to a checked source.
    for (const e of events) {
      expect(e.status).toBe('verified')
      expect(e.sources.length).toBeGreaterThan(0)
      for (const s of e.sources) expect(s.url).toMatch(/^https?:\/\//)
      expect(e.text.replace(/\{\w+\}/g, '1').split(/\s+/).length).toBeLessThanOrEqual(70)
    }
  })
})
