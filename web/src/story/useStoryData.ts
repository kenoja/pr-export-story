import { useEffect, useState } from 'react'
import { useData } from '../lib/data'

/** True once the browser is idle after first paint, so the lazy explorer files never delay the story. */
export function useIdle(delayMs = 800): boolean {
  const [idle, setIdle] = useState(false)
  useEffect(() => {
    const t = window.setTimeout(() => setIdle(true), delayMs)
    return () => window.clearTimeout(t)
  }, [delayMs])
  return idle
}

export function useStoryData() {
  const idle = useIdle()
  const facts = useData('facts')
  const totals = useData('totals')
  const sectors = useData('sectors')
  const trajectories = useData('trajectories')
  const series = useData('pr_series')
  const products = useData('products')
  const concentration = useData('concentration')
  const productSpace = useData('product_space', idle)
  const pci = useData('pci', idle)
  const destinations = useData('destinations', idle)
  const destinationsAll = useData('destinations_all', idle)
  const peers = useData('peers', idle)
  return { facts, totals, concentration, sectors, trajectories, series, products, productSpace, pci, destinations, destinationsAll, peers }
}
export type StoryData = ReturnType<typeof useStoryData>
