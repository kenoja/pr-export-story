/** Types for every JSON contract written by scripts/05_build_web_data.py. */

export type Trajectory = 'grew' | 'declined' | 'disappeared' | 'new' | 'stable' | 'transient'

export interface Product {
  hs4: string
  name: string
  sector: string
  hs92_match: 'exact' | 'converted' | 'split' | 'none'
  in_product_space: boolean
  hs92?: string
  x?: number
  y?: number
  cluster?: string
  aliases?: string[]
}

export interface SeriesPoint { year: number; value_usd: number; rca: number | null }
export type PrSeries = Record<string, SeriesPoint[]>

export interface TrajectoryRow {
  hs4: string
  start_value: number
  end_value: number
  status: Trajectory
  start_year: number
  end_year: number
}

export interface SectorRow { year: number; sector: string; value_usd: number }

export interface ConcentrationRow {
  year: number
  total_usd: number
  n_products: number
  top1_share: number
  top3_share: number
  hhi: number
  top1_hs4: string
}

export interface PciPoint { year: number; pci: number; rank: number; n: number; world_usd: number }
export type Pci = Record<string, PciPoint[]>

export interface Destination { country: string; value_usd: number }
export type Destinations = Record<string, Record<string, Destination[]>>

export interface PeerPoint { year: number; value_usd: number; rca: number | null; share: number | null }
export type Peers = Record<string, Record<string, PeerPoint[]>>

export interface ProductSpace {
  nodes: { hs4: string; x: number; y: number; cluster: string }[]
  edges: [string, string][]
}

export interface Totals {
  iepr: { year: number; exports_usd: number; imports_usd: number; months: number }[]
  iepr_monthly: { month: string; exports_usd: number; imports_usd: number }[]
  census_foreign: { year: number; exports_usd: number }[]
  foreign_share: { year: number; foreign_usd: number; total_usd: number; share: number }[]
  census_vs_iepr_nonus: { year: number; census_usd: number; iepr_nonus_usd: number; ratio: number }[]
}

export interface Hs6Row { hs6: string; name: string; value_usd: number; share: number }
export interface Hs6File { year: number; products: Record<string, Hs6Row[]> }

export interface Fact {
  value: number | string | null
  unit: string
  label: string
  source: string
  computed_by: string
  reason?: string
}
export type Facts = Record<string, Fact>

export interface Coverage {
  census_years: number[]
  census_unavailable_years: number[]
  iepr_years: number[]
  iepr_partial_years: Record<string, number>
  iepr_last_month: string
  generated_utc: string
  atlas_years: number[]
  hs_match: { year: number; matched_share: number | null; unmatched: { hs4: string; value_usd: number; reason: string }[] }[]
}

export interface EventSource { label: string; url: string }
export interface StoryEvent {
  id: string
  date: string
  year: number
  /** YYYY-MM when the event has a known month (used on monthly charts). */
  month?: string
  type: 'law' | 'event' | 'market' | 'data' | 'context'
  chapter: string
  title: string
  text: string
  how_to_see: string
  sources: EventSource[]
  status: 'verified'
}

/** File name (without .json) -> type. */
export interface DataFiles {
  coverage: Coverage
  products: Product[]
  pr_series: PrSeries
  trajectories: TrajectoryRow[]
  trajectories_2013: TrajectoryRow[]
  sectors: SectorRow[]
  concentration: ConcentrationRow[]
  pci: Pci
  destinations: Destinations
  destinations_all: Record<string, Destination[]>
  hs6: Hs6File
  peers: Peers
  product_space: ProductSpace
  totals: Totals
  facts: Facts
}
export type DataName = keyof DataFiles
/** Loaded lazily, only when the explorer or a chapter that needs them opens. */
export const LAZY_EXPLORER_FILES: DataName[] = ['product_space', 'pci', 'destinations', 'destinations_all', 'peers']

export interface ChapterStep {
  text: string
  graphic: { chart: `G${number}`; state: Record<string, unknown> }
}
export interface Chapter {
  id: string
  priority: 'M' | 'S' | 'C'
  title: string
  period: string
  steps: ChapterStep[]
  cards: string[]
  footnote: string
}
