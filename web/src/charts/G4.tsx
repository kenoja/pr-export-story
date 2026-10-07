import ChartFrame from './ChartFrame'
import type { PrSeries, Product, TrajectoryRow } from '../lib/types'

export interface G4Props {
  series?: PrSeries; trajectories?: TrajectoryRow[]; products?: Product[]; onProduct?: (hs4: string) => void;
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G4(props: G4Props) {
  const { series } = props
  void props.state
  return (
    <ChartFrame id="G4" hasData={!!(series && Object.keys(series).length)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
