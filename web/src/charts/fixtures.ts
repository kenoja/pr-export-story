import type { Destinations, Facts, Pci, Peers, PrSeries, Product, ProductSpace, SectorRow, StoryEvent, Totals, TrajectoryRow } from '../lib/types'

/** Small invented inputs for smoke tests only. Never shipped to the site. */
export const totals: Totals = {
  iepr: [{ year: 2003, exports_usd: 5e10, imports_usd: 3e10, months: 12 }, { year: 2004, exports_usd: 5.5e10, imports_usd: 3.1e10, months: 12 }],
  iepr_monthly: [{ month: '2003-01', exports_usd: 4e9, imports_usd: 2.5e9 }, { month: '2003-02', exports_usd: 4.1e9, imports_usd: 2.6e9 }],
  census_foreign: [{ year: 2003, exports_usd: 1e10 }],
  foreign_share: [{ year: 2003, foreign_usd: 1e10, total_usd: 5e10, share: 0.2 }],
  census_vs_iepr_nonus: [],
}
export const events: StoryEvent[] = []
export const facts: Facts = {}
export const sectors: SectorRow[] = [{ year: 2010, sector: 'Chemicals', value_usd: 9e9 }, { year: 2011, sector: 'Chemicals', value_usd: 9.5e9 }]
export const trajectories: TrajectoryRow[] = [{ hs4: '3002', start_value: 1e9, end_value: 8e9, status: 'grew', start_year: 2010, end_year: 2025 }]
export const products: Product[] = [{ hs4: '3002', name: 'Serums and vaccines', sector: 'Chemicals', hs92_match: 'exact', in_product_space: true, x: 0, y: 0, cluster: 'c' }]
export const series: PrSeries = { '3002': [{ year: 2010, value_usd: 1e9, rca: 2 }, { year: 2011, value_usd: 2e9, rca: 2.5 }] }
export const pci: Pci = { '3002': [{ year: 2010, pci: 1, rank: 100, n: 1200, world_usd: 1e11 }, { year: 2011, pci: 1.1, rank: 90, n: 1200, world_usd: 1.1e11 }] }
export const destinations: Destinations = { '3002': { '2011': [{ country: 'Netherlands', value_usd: 5e8 }] } }
export const peers: Peers = { IRL: { '3002': [{ year: 2011, value_usd: 1e9, rca: 3, share: 0.1 }] } }
export const productSpace: ProductSpace = { nodes: [{ hs4: '3002', x: 0, y: 0, cluster: 'c' }, { hs4: '3004', x: 1, y: 1, cluster: 'c' }], edges: [['3002', '3004']] }
