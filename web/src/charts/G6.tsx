import ChartFrame from './ChartFrame'
import type { Totals } from '../lib/types'

export interface G6Props {
  totals?: Totals;
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G6(props: G6Props) {
  const { totals } = props
  void props.state
  return (
    <ChartFrame id="G6" hasData={!!(totals?.foreign_share.length)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
