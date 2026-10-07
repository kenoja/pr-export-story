import ChartFrame from './ChartFrame'
import type { Product, TrajectoryRow } from '../lib/types'

export interface G3Props {
  trajectories?: TrajectoryRow[]; products?: Product[]; onProduct?: (hs4: string) => void;
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G3(props: G3Props) {
  const { trajectories } = props
  void props.state
  return (
    <ChartFrame id="G3" hasData={!!(trajectories?.length)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
