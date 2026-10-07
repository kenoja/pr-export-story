import G1 from '../charts/G1'
import G2 from '../charts/G2'
import G3 from '../charts/G3'
import G4 from '../charts/G4'
import G5 from '../charts/G5'
import G6 from '../charts/G6'
import G7 from '../charts/G7'
import G8 from '../charts/G8'
import G9 from '../charts/G9'
import events from '../content/events.json'
import type { StoryEvent } from '../lib/types'
import type { StoryData } from './useStoryData'

interface Props {
  chart: string
  state: Record<string, unknown>
  data: StoryData
  onEvent: (id: string) => void
  onProduct: (hs4: string) => void
}

/** Picks the chart for a step and hands it the story data plus the step's state. */
export default function GraphicSwitch({ chart, state, data: d, onEvent, onProduct }: Props) {
  switch (chart) {
    case 'G1': return <G1 totals={d.totals.data} events={events as StoryEvent[]} facts={d.facts.data} concentration={d.concentration.data} products={d.products.data} onEvent={onEvent} state={state} />
    case 'G2': return <G2 sectors={d.sectors.data} state={state} />
    case 'G3': return <G3 trajectories={d.trajectories.data} products={d.products.data} onProduct={onProduct} state={state} />
    case 'G4': return <G4 series={d.series.data} trajectories={d.trajectories.data} products={d.products.data} onProduct={onProduct} state={state} />
    case 'G5': return <G5 state={state} />
    case 'G6': return <G6 totals={d.totals.data} state={state} />
    case 'G7': return <G7 destinations={d.destinations.data} allDestinations={d.destinationsAll.data} series={d.series.data} products={d.products.data} loading={d.destinations.loading} onProduct={onProduct} state={state} />
    case 'G8': return <G8 pci={d.pci.data} series={d.series.data} products={d.products.data} loading={d.pci.loading} onProduct={onProduct} state={state} />
    case 'G9': return <G9 productSpace={d.productSpace.data} products={d.products.data} series={d.series.data} loading={d.productSpace.loading} onProduct={onProduct} state={state} />
    default: return null
  }
}
