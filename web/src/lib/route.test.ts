import { describe, expect, it } from 'vitest'
import { formatHash, parseHash } from './route'

describe('hash routing', () => {
  it('parses deep links to a chapter and a product', () => {
    // Why: shared links like #explore/3002 must open the right product.
    expect(parseHash('#story/c3')).toEqual({ section: 'story', param: 'c3' })
    expect(parseHash('#explore/3002')).toEqual({ section: 'explore', param: '3002' })
  })
  it('falls back to the story for empty or unknown hashes', () => {
    // Why: a mistyped link must still land on a working page.
    expect(parseHash('')).toEqual({ section: 'story', param: null })
    expect(parseHash('#nonsense/1')).toEqual({ section: 'story', param: '1' })
  })
  it('round-trips', () => {
    expect(formatHash(parseHash('#data'))).toBe('#data')
  })
})
