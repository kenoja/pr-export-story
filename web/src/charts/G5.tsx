import ChartFrame from './ChartFrame'

export interface G5Props {
  
  state?: Record<string, unknown>
}

/** Skeleton: frame, empty state and aria wiring. The drawing is added in the chapter task that first needs it. */
export default function G5(props: G5Props) {
  void props.state
  return (
    <ChartFrame id="G5" hasData={!!(true)}>
      {(w) => <svg width={w} height={240} aria-hidden="true" />}
    </ChartFrame>
  )
}
