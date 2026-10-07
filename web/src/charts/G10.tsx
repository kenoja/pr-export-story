import ChartFrame from './ChartFrame'
import type { Destinations, Pci, Peers, PrSeries, Product } from '../lib/types'

export interface G10Props {
  hs4: string; products?: Product[]; series?: PrSeries; pci?: Pci; destinations?: Destinations; peers?: Peers;
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G10(props: G10Props) {
  const { series, pci, products } = props
  void props.state
  return (
    <ChartFrame id="G10" hasData={!!(products && series && pci)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
