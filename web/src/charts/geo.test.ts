import { describe, expect, it } from 'vitest'
import { countryPoint } from './geo'
import type { CountryFeature } from './geo'

const sq = (x: number, y: number): CountryFeature => ({ type: 'Feature', properties: { name: 'X' }, geometry: { type: 'Polygon', coordinates: [[[x, y], [x, y + 2], [x + 2, y + 2], [x + 2, y], [x, y]]] } })
const features: CountryFeature[] = [{ ...sq(10, 10), properties: { name: 'South Korea' } }, { ...sq(50, 50), properties: { name: 'Germany' } }]

describe('countryPoint', () => {
  it('maps Census spellings to map names', () => {
    // Why: "Korea, South" in the Census data must land on South Korea, not be dropped from the map.
    const p = countryPoint('Korea, South', features)!
    expect(p[0]).toBeCloseTo(11, 0)
    expect(p[1]).toBeCloseTo(11, 0)
  })
  it('uses the contiguous-states point for the United States and null for unknown names', () => {
    // Why: the polygon centroid of the U.S. sits in the wrong place; unknown names must be omitted, not guessed.
    expect(countryPoint('United States', features)).toEqual([-98.5, 39.5])
    expect(countryPoint('Atlantis', features)).toBeNull()
  })
})
