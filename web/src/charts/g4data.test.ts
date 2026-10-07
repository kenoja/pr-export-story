import { describe, expect, it } from 'vitest'
import { g4Lines } from './g4data'
import type { PrSeries, TrajectoryRow } from '../lib/types'

const mk = (vals: number[]) => vals.map((v, i) => ({ year: 2010 + i, value_usd: v, rca: null }))
const series: PrSeries = { big: mk([9e9, 9e9, 9e9, 9e9]), mid: mk([1e8, 1e8, 1e8, 1e8]), gone: mk([5e7, 4e7, 0, 0]), gone2: mk([1e6, 0, 0, 0]) }
const traj = (hs4: string, status: TrajectoryRow['status'], start: number): TrajectoryRow => ({ hs4, start_value: start, end_value: 0, status, start_year: 2010, end_year: 2013 })
const t = [traj('gone', 'disappeared', 5e7), traj('gone2', 'disappeared', 1e6)]

describe('g4Lines', () => {
  it('takes the top products by peak value, then the largest disappeared ones as ghosts', () => {
    // Why: the largest vanished products are small next to pharma, so they must be added on purpose or the "what used to be" idea disappears.
    const l = g4Lines(series, t, 2, 1)
    expect(l.map((x) => x.hs4)).toEqual(['big', 'mid', 'gone'])
  })
  it('continues a disappeared product as a dashed tail at its last value above the minimum', () => {
    // Why: "ghost lines" show what used to be; the tail must start at the last real value, not at zero.
    const g = g4Lines(series, t, 1, 1).find((x) => x.hs4 === 'gone')!
    expect(g.ghost).toBe(true)
    expect(g.solid.at(-1)).toEqual({ year: 2011, value: 4e7 })
    expect(g.ghostTail.map((p) => p.value)).toEqual([4e7, 4e7])
    expect(g.ghostTail.at(-1)!.year).toBe(2013)
  })
})
