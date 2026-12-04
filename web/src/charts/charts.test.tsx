import { cleanup, render, screen } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import G1 from './G1'
import G2 from './G2'
import G3 from './G3'
import G4 from './G4'
import G5 from './G5'
import G6 from './G6'
import G7 from './G7'
import G8 from './G8'
import G9 from './G9'
import G10 from './G10'
import * as fx from './fixtures'

afterEach(cleanup)

describe('every chart', () => {
  it('shows "Data not available yet" when its data is missing', () => {
    // Why: rule 1 — a missing dataset must show an honest empty state, never placeholder numbers.
    const empties = [<G1 />, <G2 />, <G3 />, <G4 />, <G6 />, <G7 />, <G8 />, <G9 />, <G10 hs4="3002" />]
    for (const el of empties) {
      const { unmount } = render(el)
      expect(screen.getByText(/Data not available yet/)).toBeTruthy()
      unmount()
    }
  })
  it('renders with fixture data inside a labelled figure', () => {
    // Why: each chart must at least mount and expose an accessible name for screen readers.
    const full = [
      <G1 totals={fx.totals} events={fx.events} facts={fx.facts} />,
      <G2 sectors={fx.sectors} />,
      <G3 trajectories={fx.trajectories} products={fx.products} />,
      <G4 series={fx.series} trajectories={fx.trajectories} products={fx.products} />,
      <G5 />,
      <G6 totals={fx.totals} />,
      <G7 destinations={fx.destinations} products={fx.products} />,
      <G8 pci={fx.pci} series={fx.series} products={fx.products} />,
      <G9 productSpace={fx.productSpace} products={fx.products} series={fx.series} />,
      <G10 hs4="3002" products={fx.products} series={fx.series} pci={fx.pci} destinations={fx.destinations} peers={fx.peers} />,
    ]
    for (const el of full) {
      const { container, unmount } = render(el)
      expect(container.querySelector('figure[aria-label]')).toBeTruthy()
      expect(container.querySelector('[role="group"][aria-label]')).toBeTruthy()
      unmount()
    }
  })
})
