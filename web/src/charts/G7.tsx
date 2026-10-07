import ChartFrame from './ChartFrame'
import type { Destinations, Product } from '../lib/types'

export interface G7Props {
  destinations?: Destinations; products?: Product[]; onProduct?: (hs4: string) => void;
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G7(props: G7Props) {
  const { destinations } = props
  void props.state
  return (
    <ChartFrame id="G7" hasData={!!(destinations && Object.keys(destinations).length)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
