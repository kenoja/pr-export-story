import { geoCentroid } from 'd3'
import type { Feature, Geometry } from 'geojson'

export type CountryFeature = Feature<Geometry, { name: string }>
export const PUERTO_RICO: [number, number] = [-66.5, 18.2]

/** Census names that differ from the Natural Earth names in world-atlas. */
const ALIAS: Record<string, string> = {
  'Korea, South': 'South Korea',
  'Czech Republic': 'Czechia',
  'Dominican Republic': 'Dominican Rep.',
  Eswatini: 'eSwatini',
  'Trinidad And Tobago': 'Trinidad and Tobago',
  'British Virgin Islands': 'British Virgin Is.',
  'Cayman Islands': 'Cayman Is.',
  'Turks And Caicos Islands': 'Turks and Caicos Is.',
  'St Kitts And Nevis': 'St. Kitts and Nevis',
  'Antigua And Barbuda': 'Antigua and Barb.',
  'St Lucia': 'Saint Lucia',
  'St Vincent And The Grenadines': 'St. Vin. and Gren.',
  Curacao: 'Curaçao',
}

/** Places that are not separate countries in the map file. Approximate centre points (lon, lat). */
const MANUAL: Record<string, [number, number]> = {
  'United States': [-98.5, 39.5], // contiguous states; the polygon centroid would be pulled by Alaska and Hawaii
  Guadeloupe: [-61.58, 16.25],
  Martinique: [-61.02, 14.64],
  'French Guiana': [-53.13, 3.93],
  'Netherlands Antilles': [-68.98, 12.17], // dissolved in 2010; shown at Curaçao
}

/** Centre point of a destination country, or null when the name cannot be placed (it is then left off the map and listed in the data table). */
export function countryPoint(name: string, features: CountryFeature[]): [number, number] | null {
  if (MANUAL[name]) return MANUAL[name]
  const target = ALIAS[name] ?? name
  const f = features.find((x) => x.properties.name === target)
  if (!f) return null
  const c = geoCentroid(f)
  return Number.isFinite(c[0]) ? [c[0], c[1]] : null
}
