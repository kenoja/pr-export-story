import ChartFrame from './ChartFrame'
import type { SectorRow } from '../lib/types'

export interface G2Props {
  sectors?: SectorRow[];
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G2(props: G2Props) {
  const { sectors } = props
  void props.state
  return (
    <ChartFrame id="G2" hasData={!!(sectors?.length)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
