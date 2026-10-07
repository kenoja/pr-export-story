import ChartFrame from './ChartFrame'
import type { PrSeries, Product, ProductSpace } from '../lib/types'

export interface G9Props {
  productSpace?: ProductSpace; products?: Product[]; series?: PrSeries; onProduct?: (hs4: string) => void;
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G9(props: G9Props) {
  const { productSpace } = props
  void props.state
  return (
    <ChartFrame id="G9" hasData={!!(productSpace?.nodes.length)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
