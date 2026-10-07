import ChartFrame from './ChartFrame'
import type { Facts, StoryEvent, Totals } from '../lib/types'

export interface G1Props {
  totals?: Totals; events?: StoryEvent[]; facts?: Facts; onEvent?: (id: string) => void;
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G1(props: G1Props) {
  const { totals } = props
  void props.state
  return (
    <ChartFrame id="G1" hasData={!!(totals?.iepr.length)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
