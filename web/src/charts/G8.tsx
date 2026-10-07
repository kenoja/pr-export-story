import ChartFrame from './ChartFrame'
import type { Pci, PrSeries, Product } from '../lib/types'

export interface G8Props {
  pci?: Pci; series?: PrSeries; products?: Product[]; onProduct?: (hs4: string) => void;
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G8(props: G8Props) {
  const { series, pci } = props
  void props.state
  return (
    <ChartFrame id="G8" hasData={!!(pci && series && Object.keys(pci).length)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
